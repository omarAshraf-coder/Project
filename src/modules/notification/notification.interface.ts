import { Types } from 'mongoose';

export type NotificationType = 'follow' | 'like' | 'comment' | 'post';

export interface INotification {
  notification_id: string;
  recipient_id: Types.ObjectId | string;
  sender_id: Types.ObjectId | string;
  type: NotificationType | string;
  target_id: Types.ObjectId | string;
  is_read: boolean;
  created_at: Date;
}