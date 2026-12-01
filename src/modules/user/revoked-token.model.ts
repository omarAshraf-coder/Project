import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IRevokedToken extends Document {
  token: string;
  expiresAt: Date;
}

const RevokedTokenSchema: Schema<IRevokedToken> = new Schema({
  token: { type: String, required: true, unique: true, index: true },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
});

export const RevokedTokenModel: Model<IRevokedToken> =
  mongoose.models.RevokedToken ||
  mongoose.model<IRevokedToken>('RevokedToken', RevokedTokenSchema);