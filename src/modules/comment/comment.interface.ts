import { Document, Types } from 'mongoose';

export interface IComment {
  content: string;
  post: Types.ObjectId;
  author: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ICommentDocument extends IComment, Document {
  _id: Types.ObjectId;
}