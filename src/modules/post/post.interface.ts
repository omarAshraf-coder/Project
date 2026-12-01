import { Document, Types } from 'mongoose';

export interface IPost {
  content: string;
  author: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IPostDocument extends IPost, Document {
  _id: Types.ObjectId;
}