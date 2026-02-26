import mongoose, { Schema, Document } from 'mongoose';

export interface IAccessToken extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  token: string;
  expiresAt: Date;
  revokedAt?: Date;
  createdAt: Date;
}

const accessTokenSchema = new Schema<IAccessToken>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User ID is required'],
    },
    token: {
      type: String,
      required: [true, 'Token is required'],
    },
    expiresAt: {
      type: Date,
      required: [true, 'Expiration date is required'],
    },
    revokedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for performance
accessTokenSchema.index({ userId: 1, expiresAt: 1 });
accessTokenSchema.index({ expiresAt: 1 });

export const AccessToken = mongoose.model<IAccessToken>(
  'AccessToken',
  accessTokenSchema
);
