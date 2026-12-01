import { Document, Types } from 'mongoose';

export interface IUser {
  username: string;
  email: string;
  password: string;
  followers: Types.ObjectId[];
  following: Types.ObjectId[];
  isPublic: boolean;
  failedLoginAttempts?: number;
  banUntil?: Date | null;
  twoFactorEnabled?: boolean;
  twoFactorCode?: string | null;
  twoFactorExpires?: Date | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IUserDocument extends IUser, Document {
  _id: Types.ObjectId;
}