export type ResourceType = 'gitlab' | 'figma' | 'notion' | 'doc' | 'pdf' | 'other';

export interface ProjectResource {
  id: string;
  projectId: string;
  addedBy: {
    id: string;
    name: string;
  };
  label: string;
  url: string;
  type: ResourceType;
  createdAt: string;
}
