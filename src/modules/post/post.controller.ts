import { Request, Response } from 'express';
import { PostService } from './post.service';

interface AuthRequest extends Request {
  user?: {
    id?: string;
    userId?: string;
  };
}

export class PostController {
  private postService: PostService;

  constructor() {
    this.postService = new PostService();
  }

  private getUserId(req: AuthRequest): string {
    const id = req.user?.id || req.user?.userId;
    if (!id) {
      throw { statusCode: 401, message: 'Unauthorized' };
    }
    return String(id);
  }

  private handleError(res: Response, error: unknown): void {
    const err = error as { statusCode?: number; message?: string };
    res.status(err.statusCode || 500).json({
      message: err.message || 'Server error',
    });
  }

  createPost = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = this.getUserId(req);
      const { content } = req.body as { content?: string };
      const post = await this.postService.createPost(content, userId);
      res.status(201).json({
        message: 'Post created successfully!',
        post,
      });
    } catch (error) {
      this.handleError(res, error);
    }
  };

  getPosts = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = this.getUserId(req);
      const posts = await this.postService.getPosts(userId);
      res.status(200).json(posts);
    } catch (error) {
      this.handleError(res, error);
    }
  };

  getSinglePost = async (req: Request, res: Response): Promise<void> => {
    try {
      const id = String(req.params.id);
      const post = await this.postService.getSinglePost(id);
      res.status(200).json(post);
    } catch (error) {
      this.handleError(res, error);
    }
  };

  updatePost = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = this.getUserId(req);
      const id = String(req.params.id);
      const { content } = req.body as { content?: string };
      const post = await this.postService.updatePost(id, userId, content);
      res.status(200).json({
        message: 'Post updated successfully!',
        post,
      });
    } catch (error) {
      this.handleError(res, error);
    }
  };

  deletePost = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = this.getUserId(req);
      const id = String(req.params.id);
      await this.postService.deletePost(id, userId);
      res.status(200).json({ message: 'Post deleted successfully!' });
    } catch (error) {
      this.handleError(res, error);
    }
  };
}