import mongoose, { Schema, Document } from 'mongoose';

export type ResourceType = 'gitlab' | 'figma' | 'notion' | 'doc' | 'pdf' | 'other';

export interface IProjectResource extends Document {
  _id: mongoose.Types.ObjectId;
  projectId: mongoose.Types.ObjectId;
  addedBy: mongoose.Types.ObjectId;
  label: string;
  url: string;
  type: ResourceType;
  createdAt: Date;
  updatedAt: Date;
}

const projectResourceSchema = new Schema<IProjectResource>(
  {
    projectId: {
      type: Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
    },
    addedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    label: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 100,
    },
    url: {
      type: String,
      required: true,
      maxlength: 2000,
    },
    type: {
      type: String,
      enum: ['gitlab', 'figma', 'notion', 'doc', 'pdf', 'other'],
      required: true,
    },
  },
  { timestamps: true }
);

projectResourceSchema.index({ projectId: 1, createdAt: -1 });
projectResourceSchema.index({ addedBy: 1 });

export const ProjectResource = mongoose.model<IProjectResource>('ProjectResource', projectResourceSchema);
