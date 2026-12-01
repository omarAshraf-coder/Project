import { NotificationRepository } from './notification.repository';
import { NotificationType } from './notification.interface';

export class NotificationService {
  private notificationRepository: NotificationRepository;

  constructor() {
    this.notificationRepository = new NotificationRepository();
  }

  async createNotification(params: {
    recipientId: string;
    senderId: string;
    type: NotificationType | string;
    targetId: string;
  }) {
    if (params.recipientId.toString() === params.senderId.toString()) {
      return null;
    }

    return this.notificationRepository.create({
      recipient_id: params.recipientId,
      sender_id: params.senderId,
      type: params.type,
      target_id: params.targetId,
      is_read: false,
      created_at: new Date(),
    });
  }

  async getMyNotifications(userId: string) {
    return this.notificationRepository.findByRecipient(userId);
  }

  async readNotification(notificationId: string, userId: string) {
    const updated = await this.notificationRepository.markAsRead(notificationId, userId);
    if (!updated) {
      throw new Error('Notification not found');
    }
    return updated;
  }
}