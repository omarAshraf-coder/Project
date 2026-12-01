import { Request, Response } from 'express';
import { CommentService } from './comment.service';

interface AuthRequest extends Request {
  user?: {
    id?: string;
    userId?: string;
  };
}

export class CommentController {
  private commentService: CommentService;

  constructor() {
    this.commentService = new CommentService();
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

  createComment = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = this.getUserId(req);
      const postId = String(req.params.postId);
      const { content } = req.body as { content?: string };
      const comment = await this.commentService.createComment(postId, userId, content);
      res.status(201).json({
        message: 'Comment created',
        comment,
      });
    } catch (error) {
      this.handleError(res, error);
    }
  };

  getPostComments = async (req: Request, res: Response): Promise<void> => {
    try {
      const postId = String(req.params.postId);
      const comments = await this.commentService.getPostComments(postId);
      res.status(200).json({
        count: comments.length,
        comments,
      });
    } catch (error) {
      this.handleError(res, error);
    }
  };

  getSingleComment = async (req: Request, res: Response): Promise<void> => {
    try {
      const commentId = String(req.params.commentId);
      const comment = await this.commentService.getSingleComment(commentId);
      res.status(200).json({ comment });
    } catch (error) {
      this.handleError(res, error);
    }
  };

  updateComment = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = this.getUserId(req);
      const commentId = String(req.params.commentId);
      const { content } = req.body as { content?: string };
      const comment = await this.commentService.updateComment(commentId, userId, content);
      res.status(200).json({
        message: 'Comment updated',
        comment,
      });
    } catch (error) {
      this.handleError(res, error);
    }
  };

  deleteComment = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
      const userId = this.getUserId(req);
      const commentId = String(req.params.commentId);
      await this.commentService.deleteComment(commentId, userId);
      res.status(200).json({ message: 'Comment deleted successfully' });
    } catch (error) {
      this.handleError(res, error);
    }
  };
}