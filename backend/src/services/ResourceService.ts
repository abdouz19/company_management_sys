import mongoose from 'mongoose';
import { Project } from '../models/Project';
import { ProjectResource, ResourceType } from '../models/ProjectResource';
import type { IProjectResource } from '../models/ProjectResource';

interface ResourceAddedBy {
  id: string;
  name: string;
}

interface FormattedResource {
  id: string;
  projectId: string;
  addedBy: ResourceAddedBy;
  label: string;
  url: string;
  type: ResourceType;
  createdAt: string;
}

interface RequestUser {
  userId: string;
  role: string;
  name: string;
}

function formatResource(r: IProjectResource & { addedBy: { _id: mongoose.Types.ObjectId; name: string } | mongoose.Types.ObjectId }): FormattedResource {
  const addedBy = r.addedBy as unknown as { _id: mongoose.Types.ObjectId; name: string };
  return {
    id: r._id.toString(),
    projectId: r.projectId.toString(),
    addedBy: {
      id: addedBy._id.toString(),
      name: addedBy.name,
    },
    label: r.label,
    url: r.url,
    type: r.type,
    createdAt: r.createdAt.toISOString(),
  };
}

function detectType(url: string): ResourceType {
  const lower = url.toLowerCase();
  if (lower.includes('gitlab.com') || lower.includes('github.com')) return 'gitlab';
  if (lower.includes('figma.com')) return 'figma';
  if (lower.includes('notion.so') || lower.includes('notion.site')) return 'notion';
  if (lower.includes('docs.google.com') || lower.includes('drive.google.com')) return 'doc';
  if (lower.endsWith('.pdf') || lower.includes('.pdf?')) return 'pdf';
  return 'other';
}

async function assertProjectMember(projectId: string, userId: string, role?: string): Promise<void> {
  if (role === 'Founder' || role === 'General Manager') return;
  const project = await Project.findById(projectId).lean();
  if (!project) {
    const err = new Error('Project not found') as Error & { status: number; code: string };
    err.status = 404;
    err.code = 'NOT_FOUND';
    throw err;
  }
  const isMember = project.memberIds.some((id) => id.toString() === userId);
  if (!isMember) {
    const err = new Error('You are not a member of this project') as Error & { status: number; code: string };
    err.status = 403;
    err.code = 'FORBIDDEN';
    throw err;
  }
}

export const ResourceService = {
  detectType,

  async listResources(projectId: string, requestUserId: string, requestUserRole?: string): Promise<FormattedResource[]> {
    await assertProjectMember(projectId, requestUserId, requestUserRole);
    const resources = await ProjectResource.find({ projectId: new mongoose.Types.ObjectId(projectId) })
      .populate<{ addedBy: { _id: mongoose.Types.ObjectId; name: string } }>('addedBy', 'name')
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    return resources.map((r) => formatResource(r as unknown as IProjectResource & { addedBy: { _id: mongoose.Types.ObjectId; name: string } }));
  },

  async addResource(
    projectId: string,
    data: { label: string; url: string },
    requestUser: RequestUser
  ): Promise<FormattedResource> {
    await assertProjectMember(projectId, requestUser.userId, requestUser.role);
    const type = detectType(data.url);
    const resource = await ProjectResource.create({
      projectId: new mongoose.Types.ObjectId(projectId),
      addedBy: new mongoose.Types.ObjectId(requestUser.userId),
      label: data.label,
      url: data.url,
      type,
    });
    const populated = await ProjectResource.findById(resource._id)
      .populate<{ addedBy: { _id: mongoose.Types.ObjectId; name: string } }>('addedBy', 'name')
      .lean();
    return formatResource(populated as unknown as IProjectResource & { addedBy: { _id: mongoose.Types.ObjectId; name: string } });
  },

  async deleteResource(
    projectId: string,
    resourceId: string,
    requestUser: RequestUser
  ): Promise<void> {
    const resource = await ProjectResource.findOne({
      _id: new mongoose.Types.ObjectId(resourceId),
      projectId: new mongoose.Types.ObjectId(projectId),
    });
    if (!resource) {
      const err = new Error('Resource not found') as Error & { status: number; code: string };
      err.status = 404;
      err.code = 'NOT_FOUND';
      throw err;
    }
    const isOwner = resource.addedBy.toString() === requestUser.userId;
    const isPrivileged = requestUser.role === 'Founder' || requestUser.role === 'General Manager';
    if (!isOwner && !isPrivileged) {
      const err = new Error('You do not have permission to delete this resource') as Error & { status: number; code: string };
      err.status = 403;
      err.code = 'FORBIDDEN';
      throw err;
    }
    await resource.deleteOne();
  },
};
