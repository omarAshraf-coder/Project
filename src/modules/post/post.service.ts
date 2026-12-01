import { Types } from 'mongoose';
import { PostRepository } from './post.repository';
import { IPostDocument } from './post.interface';

export class PostService {
  private postRepository: PostRepository;

  constructor() {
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

  async createPost(content: string | undefined, authorId: string): Promise<IPostDocument> {
    if (!content || !content.trim()) {
      throw { statusCode: 400, message: 'Post content is required' };
    }

    return this.postRepository.create({
      content: content.trim(),
      author: new Types.ObjectId(authorId),
    });
  }

  async getPosts(authorId: string): Promise<IPostDocument[]> {
    return this.postRepository.findByAuthor(authorId);
  }

  async getSinglePost(postId: string): Promise<IPostDocument> {
    const post = await this.postRepository.findById(postId);
    if (!post) {
      throw { statusCode: 404, message: 'Post not found' };
    }
    return post;
  }

  async updatePost(
    postId: string,
    userId: string,
    content: string | undefined
  ): Promise<IPostDocument> {
    const post = await this.postRepository.findById(postId);
    if (!post) {
      throw { statusCode: 404, message: 'Post not found' };
    }

    if (this.extractId(post.author) !== userId) {
      throw { statusCode: 403, message: 'Only the post owner can update their post' };
    }

    if (content && content.trim()) {
      post.content = content.trim();
    }

    return post.save();
  }

  async deletePost(postId: string, userId: string): Promise<void> {
    const post = await this.postRepository.findById(postId);
    if (!post) {
      throw { statusCode: 404, message: 'Post not found' };
    }

    if (this.extractId(post.author) !== userId) {
      throw { statusCode: 403, message: 'Only the post owner can delete their post' };
    }

    await post.deleteOne();
  }
}