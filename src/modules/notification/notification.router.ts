import { Router } from 'express';
import { NotificationController } from './notification.controller';
import { auth } from '../../middleware/auth.middleware';

const router = Router();
const notificationController = new NotificationController();

router.get('/', auth, notificationController.getNotifications);
router.patch('/:id/read', auth, notificationController.markAsRead);

export default router;