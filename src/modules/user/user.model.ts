import mongoose, { Schema, Model, Document, Types } from 'mongoose';

export interface IUser {
  name?: string;
  username?: string;
  email: string;
  password?: string;
  googleId?: string;
  isVerified?: boolean;
  otpCode?: string | null;
  otpExpiresAt?: Date | null;
  resetOtpCode?: string | null;
  resetOtpExpiresAt?: Date | null;
  failedLoginAttempts?: number;
  lockUntil?: Date | null;
  banUntil?: Date | null;
  twoFactorEnabled?: boolean;
  twoFactorOtpCode?: string | null;
  twoFactorOtpExpiresAt?: Date | null;
  twoFactorCode?: string | null;
  twoFactorExpires?: Date | null;
  followers?: Types.ObjectId[];
  following?: Types.ObjectId[];
  isPublic?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IUserDocument extends IUser, Document {
  _id: Types.ObjectId;
}

const userSchema = new Schema<IUserDocument>(
  {
    name: { type: String, trim: true },
    username: { type: String, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String },
    googleId: { type: String },
    isVerified: { type: Boolean, default: false },
    otpCode: { type: String, default: null },
    otpExpiresAt: { type: Date, default: null },
    resetOtpCode: { type: String, default: null },
    resetOtpExpiresAt: { type: Date, default: null },
    failedLoginAttempts: { type: Number, default: 0 },
    lockUntil: { type: Date, default: null },
    banUntil: { type: Date, default: null },
    twoFactorEnabled: { type: Boolean, default: false },
    twoFactorOtpCode: { type: String, default: null },
    twoFactorOtpExpiresAt: { type: Date, default: null },
    twoFactorCode: { type: String, default: null },
    twoFactorExpires: { type: Date, default: null },
    followers: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    following: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    isPublic: { type: Boolean, default: true },
  },
  {
    timestamps: true,
  }
);

export const UserModel: Model<IUserDocument> =
  mongoose.models.User || mongoose.model<IUserDocument>('User', userSchema);