import { Types } from 'mongoose';
import { CommentRepository } from './comment.repository';
import { PostRepository } from '../post/post.repository';
import { ICommentDocument } from './comment.interface';

export class CommentService {
  private commentRepository: CommentRepository;
  private postRepository: PostRepository;

  constructor() {
    this.commentRepository = new CommentRepository();
    this.postRepository = new PostRepository();
  }

  private extractId(field: unknown): string {
    if (typeof field === 'string') return field;
    if (field instanceof Types.ObjectId) return field.toString();
    if (typeof field === 'object' && field !== null) {
      const obj = field as { _id?: unknown; id?: unknown };
      if (obj._id) return String(obj._id);
      if (obj.id) return String(obj.id);
    }
    return String(field);
  }

  async createComment(
    postId: string,
    userId: string,
    content: string | undefined
  ): Promise<ICommentDocument> {
    if (!content || !content.trim()) {
      throw { statusCode: 400, message: 'Comment content is required' };
    }

    const post = await this.postRepository.findById(postId);
    if (!post) {
      throw { statusCode: 404, message: 'Post not found' };
    }

    const comment = await this.commentRepository.create({
      content: content.trim(),
      post: new Types.ObjectId(postId),
      author: new Types.ObjectId(userId),
    });

    return (comment as unknown as { populate: (path: string, select: string) => Promise<ICommentDocument> }).populate(
      'author',
      'username name'
    );
  }

  async getPostComments(postId: string): Promise<ICommentDocument[]> {
    return this.commentRepository.findByPost(postId);
  }

  async getSingleComment(commentId: string): Promise<ICommentDocument> {
    const comment = await this.commentRepository.findById(commentId);
    if (!comment) {
      throw { statusCode: 404, message: 'Comment not found' };
    }
    return comment;
  }

  async updateComment(
    commentId: string,
    userId: string,
    content: string | undefined
  ): Promise<ICommentDocument> {
    const comment = await this.commentRepository.findById(commentId);
    if (!comment) {
      throw { statusCode: 404, message: 'Comment not found' };
    }

    if (this.extractId(comment.author) !== userId) {
      throw {
        statusCode: 403,
        message: 'Only the comment owner can update this comment',
      };
    }

    if (content && content.trim()) {
      comment.content = content.trim();
    }

    return comment.save();
  }

  async deleteComment(commentId: string, userId: string): Promise<void> {
    const comment = await this.commentRepository.findById(commentId);
    if (!comment) {
      throw { statusCode: 404, message: 'Comment not found' };
    }

    const commentAuthorId = this.extractId(comment.author);
    const post = await this.postRepository.findById(comment.post);
    const postAuthorId = post ? this.extractId(post.author) : null;

    if (commentAuthorId !== userId && postAuthorId !== userId) {
      throw {
        statusCode: 403,
        message: 'Only the comment owner or the post owner can delete this comment',
      };
    }

    await comment.deleteOne();
  }
}