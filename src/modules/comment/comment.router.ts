import { Router } from 'express';
import { CommentController } from './comment.controller';
import { auth } from '../../middleware/auth.middleware';

const router = Router({ mergeParams: true });
const commentController = new CommentController();

router.post('/', auth, commentController.createComment);
router.get('/', commentController.getPostComments);
router.get('/:commentId', commentController.getSingleComment);
router.patch('/:commentId', auth, commentController.updateComment);
router.delete('/:commentId', auth, commentController.deleteComment);

export default router;