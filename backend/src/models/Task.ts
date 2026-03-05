import mongoose, { Schema, Document } from 'mongoose';

export enum TaskStatus {
    TODO = 'To-do',
    IN_PROGRESS = 'In Progress',
    IN_REVIEW = 'In Review',
    DONE = 'Done',
}

export interface ITask extends Document {
    _id: mongoose.Types.ObjectId;
    projectId: mongoose.Types.ObjectId;
    sprintId: mongoose.Types.ObjectId;
    createdBy: mongoose.Types.ObjectId;
    assignedTo: mongoose.Types.ObjectId;
    departmentId: mongoose.Types.ObjectId;
    title: string;
    description: string;
    status: TaskStatus;
    createdAt: Date;
    updatedAt: Date;
}

const taskSchema = new Schema<ITask>(
    {
        projectId: {
            type: Schema.Types.ObjectId,
            ref: 'Project',
            required: [true, 'Project ID is required'],
        },
        sprintId: {
            type: Schema.Types.ObjectId,
            ref: 'Sprint',
            required: [true, 'Sprint ID is required'],
        },
        createdBy: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Creator ID is required'],
        },
        assignedTo: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Assigned user ID is required'],
        },
        departmentId: {
            type: Schema.Types.ObjectId,
            ref: 'Department',
            required: [true, 'Department ID is required'],
        },
        title: {
            type: String,
            required: [true, 'Task title is required'],
            trim: true,
            maxlength: [200, 'Task title must not exceed 200 characters'],
        },
        description: {
            type: String,
            default: '',
            trim: true,
            maxlength: [2000, 'Description must not exceed 2000 characters'],
        },
        status: {
            type: String,
            enum: {
                values: Object.values(TaskStatus),
                message: 'Status must be one of: To-do, In Progress, In Review, Done',
            },
            required: [true, 'Status is required'],
            default: TaskStatus.TODO,
        },
    },
    {
        timestamps: true,
    }
);

// Indexes for performance
taskSchema.index({ sprintId: 1 });
taskSchema.index({ assignedTo: 1 });
taskSchema.index({ departmentId: 1 });
taskSchema.index({ status: 1 });
taskSchema.index({ projectId: 1, sprintId: 1 }); // sprint board query scoped to project
taskSchema.index({ sprintId: 1, departmentId: 1 }); // sprint board grouped by department
taskSchema.index({ assignedTo: 1, projectId: 1, status: 1 }); // member insights aggregation

export const Task = mongoose.model<ITask>('Task', taskSchema);
