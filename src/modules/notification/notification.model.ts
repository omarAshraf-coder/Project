import mongoose, { Schema, Document, Model } from 'mongoose';
import crypto from 'crypto';
import { INotification } from './notification.interface';

export interface INotificationDocument extends INotification, Document {}

const NotificationSchema: Schema<INotificationDocument> = new Schema(
  {
    notification_id: {
      type: String,
      required: true,
      unique: true,
      default: () => crypto.randomUUID(),
    },
    recipient_id: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    sender_id: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    type: {
      type: String,
      required: true,
    },
    target_id: {
      type: Schema.Types.ObjectId,
      required: true,
    },
    is_read: {
      type: Boolean,
      default: false,
    },
    created_at: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false,
  }
);

export const NotificationModel: Model<INotificationDocument> =
  mongoose.models.Notification ||
  mongoose.model<INotificationDocument>('Notification', NotificationSchema);