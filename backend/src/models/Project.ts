import mongoose, { Schema, Document } from 'mongoose';

export interface IProject extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  description: string;
  status: 'planning' | 'active' | 'completed';
  progress: number;
  memberIds: mongoose.Types.ObjectId[];
  ventureleadId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
}

const projectSchema = new Schema<IProject>(
  {
    name: {
      type: String,
      required: [true, 'Project name is required'],
      minlength: [1, 'Project name must be at least 1 character'],
      maxlength: [100, 'Project name must not exceed 100 characters'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
      maxlength: [1000, 'Description must not exceed 1000 characters'],
      trim: true,
    },
    status: {
      type: String,
      enum: {
        values: ['planning', 'active', 'completed'],
        message: 'Status must be one of: planning, active, completed',
      },
      required: [true, 'Status is required'],
      default: 'planning',
    },
    progress: {
      type: Number,
      required: [true, 'Progress is required'],
      min: [0, 'Progress must be at least 0'],
      max: [100, 'Progress must not exceed 100'],
      default: 0,
      validate: {
        validator: (v: number) => Number.isInteger(v),
        message: 'Progress must be an integer',
      },
    },
    memberIds: {
      type: [Schema.Types.ObjectId],
      ref: 'User',
      default: [],
    },
    ventureleadId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for performance
projectSchema.index({ status: 1 });
projectSchema.index({ status: 1, createdAt: -1 });
projectSchema.index({ memberIds: 1 });
projectSchema.index({ createdAt: -1 });
projectSchema.index({ ventureleadId: 1 });

export const Project = mongoose.model<IProject>('Project', projectSchema);
