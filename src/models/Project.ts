import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IProject extends Document {
  _id: string;
  userId: string;
  name: string;
  description: string;
  ideaDescription?: string;
  guidedQuestions?: string[];
  aiAdvice?: string;
  prototypeCode?: string;
  projectFiles?: {
    filename: string;
    content: string;
    path: string;
  }[];
  hostLink?: string;
  walrusStorageId?: string;
  walrusSiteId?: string;
  paymentStatus: 'pending' | 'paid' | 'failed';
  paymentMethod?: 'traditional' | 'sui';
  paymentTransactionId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ProjectSchema: Schema = new Schema(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    ideaDescription: {
      type: String,
    },
    guidedQuestions: [
      {
        type: String,
      },
    ],
    aiAdvice: {
      type: String,
    },
    prototypeCode: {
      type: String,
    },
    projectFiles: [
      {
        filename: String,
        content: String,
        path: String,
      },
    ],
    hostLink: {
      type: String,
    },
    walrusStorageId: {
      type: String,
    },
    walrusSiteId: {
      type: String,
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed'],
      default: 'pending',
    },
    paymentMethod: {
      type: String,
      enum: ['traditional', 'sui'],
    },
    paymentTransactionId: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

const Project: Model<IProject> =
  mongoose.models.Project || mongoose.model<IProject>('Project', ProjectSchema);

export default Project;

