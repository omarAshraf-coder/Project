import mongoose, { Schema, Model } from 'mongoose';
import { IPostDocument } from './post.interface';

const postSchema = new Schema<IPostDocument>(
  {
    content: {
      type: String,
      required: true,
      trim: true,
    },
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export const PostModel: Model<IPostDocument> =
  mongoose.models.Post || mongoose.model<IPostDocument>('Post', postSchema);