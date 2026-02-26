import mongoose, { Schema, Document } from 'mongoose';

export type DepartmentName =
  | 'Backend'
  | 'Frontend'
  | 'Mobile'
  | 'AI'
  | 'Business'
  | 'Engineering'
  | 'Design';

export interface IDepartment extends Document {
  _id: mongoose.Types.ObjectId;
  name: DepartmentName;
  createdAt: Date;
}

const departmentSchema = new Schema<IDepartment>(
  {
    name: {
      type: String,
      enum: {
        values: [
          'Backend',
          'Frontend',
          'Mobile',
          'AI',
          'Business',
          'Engineering',
          'Design',
        ],
        message:
          'Department name must be one of: Backend, Frontend, Mobile, AI, Business, Engineering, Design',
      },
      required: [true, 'Department name is required'],
      unique: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for name lookup
departmentSchema.index({ name: 1 }, { unique: true });

export const Department = mongoose.model<IDepartment>(
  'Department',
  departmentSchema
);
