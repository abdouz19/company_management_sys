import mongoose, { Schema, Document } from 'mongoose';

export type SprintStatus = 'active' | 'closed';

export interface ISprint extends Document {
    _id: mongoose.Types.ObjectId;
    projectId: mongoose.Types.ObjectId;
    name: string;
    startDate: Date;
    endDate: Date;
    status: SprintStatus;
    createdBy: mongoose.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const sprintSchema = new Schema<ISprint>(
    {
        projectId: {
            type: Schema.Types.ObjectId,
            ref: 'Project',
            required: [true, 'Project ID is required'],
        },
        name: {
            type: String,
            required: [true, 'Sprint name is required'],
            trim: true,
            maxlength: [100, 'Sprint name must not exceed 100 characters'],
        },
        startDate: {
            type: Date,
            required: [true, 'Start date is required'],
        },
        endDate: {
            type: Date,
            required: [true, 'End date is required'],
        },
        status: {
            type: String,
            enum: {
                values: ['active', 'closed'],
                message: 'Status must be one of: active, closed',
            },
            required: [true, 'Status is required'],
            default: 'active',
        },
        createdBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Creator ID is required'],
        },
    },
    {
        timestamps: true,
    }
);

// Indexes for performance
sprintSchema.index({ projectId: 1 });
sprintSchema.index({ startDate: 1 });
sprintSchema.index({ endDate: 1 });
sprintSchema.index({ projectId: 1, status: 1 }); // primary lookup: active sprint per project

export const Sprint = mongoose.model<ISprint>('Sprint', sprintSchema);
