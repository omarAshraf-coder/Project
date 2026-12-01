import { NotificationModel, INotificationDocument } from './notification.model';
import { INotification } from './notification.interface';

export class NotificationRepository {
  async create(data: Partial<INotification>): Promise<INotificationDocument> {
    return NotificationModel.create(data);
  }

  async findByRecipient(recipientId: string): Promise<INotificationDocument[]> {
    return NotificationModel.find({ recipient_id: recipientId }).sort({ created_at: -1 });
  }

  async markAsRead(
    notificationId: string,
    recipientId: string
  ): Promise<INotificationDocument | null> {
    return NotificationModel.findOneAndUpdate(
      {
        $or: [{ notification_id: notificationId }, { _id: notificationId }],
        recipient_id: recipientId,
      },
      { is_read: true },
      { new: true }
    );
  }
}