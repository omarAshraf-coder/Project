import { Router } from 'express';
import { PostController } from './post.controller';
import { auth } from '../../middleware/auth.middleware';

const router = Router();
const postController = new PostController();

router.post('/', auth, postController.createPost);
router.get('/', auth, postController.getPosts);
router.get('/:id', auth, postController.getSinglePost);
router.patch('/:id', auth, postController.updatePost);
router.delete('/:id', auth, postController.deletePost);

export default router;