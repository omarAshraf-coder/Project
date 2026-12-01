import { Response } from 'express';
import { NotificationService } from './notification.service';
import { AuthRequest } from '../../middleware/auth.middleware';

export class NotificationController {
  private notificationService: NotificationService;

  constructor() {
    this.notificationService = new NotificationService();
  }

  private getUserId(req: AuthRequest): string {
    const id = req.user?.id || req.user?.userId || req.user?.sub;
    if (!id) {
      throw new Error('Unauthorized');
    }
    return String(id);
  }

  getNotifications = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = this.getUserId(req);
      const notifications = await this.notificationService.getMyNotifications(userId);
      res.status(200).json({ notifications });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error';
      res.status(400).json({ message });
    }
  };

  markAsRead = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = this.getUserId(req);
      const rawId = req.params.id;
      const id = Array.isArray(rawId) ? rawId[0] : rawId;

      if (!id) {
        res.status(400).json({ message: 'Notification id is required' });
        return;
      }

      const notification = await this.notificationService.readNotification(id, userId);
      res.status(200).json({ message: 'Notification marked as read', notification });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error';
      res.status(400).json({ message });
    }
  };
}