import mongoose, { Schema, Document } from 'mongoose';

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  passwordHash: string;
  role: 'Founder' | 'General Manager' | 'Worker';
  departmentId?: mongoose.Types.ObjectId;
  ownedProjectId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
  lastLogin?: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      minlength: [1, 'Name must be at least 1 character'],
      maxlength: [100, 'Name must not exceed 100 characters'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Please provide a valid email address',
      ],
    },
    passwordHash: {
      type: String,
      required: [true, 'Password hash is required'],
      minlength: [60, 'Invalid password hash format'],
    },
    role: {
      type: String,
      enum: {
        values: ['Founder', 'General Manager', 'Worker'],
        message: 'Role must be one of: Founder, General Manager, Worker',
      },
      required: [true, 'Role is required'],
      default: 'Worker',
    },
    departmentId: {
      type: Schema.Types.ObjectId,
      ref: 'Department',
      default: null,
    },
    ownedProjectId: {
      type: Schema.Types.ObjectId,
      ref: 'Project',
      default: null,
    },
    lastLogin: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for performance
userSchema.index({ role: 1 });
userSchema.index({ departmentId: 1 });
userSchema.index({ ownedProjectId: 1 }, { sparse: true });
userSchema.index({ createdAt: -1 });

export const User = mongoose.model<IUser>('User', userSchema);
