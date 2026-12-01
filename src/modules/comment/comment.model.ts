import mongoose, { Schema, Model } from 'mongoose';
import { ICommentDocument } from './comment.interface';

const commentSchema = new Schema<ICommentDocument>(
  {
    content: {
      type: String,
      required: true,
      trim: true,
    },
    post: {
      type: Schema.Types.ObjectId,
      ref: 'Post',
      required: true,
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

export const CommentModel: Model<ICommentDocument> =
  mongoose.models.Comment ||
  mongoose.model<ICommentDocument>('Comment', commentSchema);