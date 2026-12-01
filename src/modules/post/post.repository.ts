import { Types } from 'mongoose';
import { PostModel } from './post.model';
import { IPost, IPostDocument } from './post.interface';

export class PostRepository {
  async create(data: Partial<IPost>): Promise<IPostDocument> {
    const post = new PostModel(data);
    return post.save();
  }

  async findById(id: string | Types.ObjectId): Promise<IPostDocument | null> {
    return PostModel.findById(id).populate('author', 'username email');
  }

  async findAll(): Promise<IPostDocument[]> {
    return PostModel.find()
      .populate('author', 'username email')
      .sort({ createdAt: -1 });
  }

  async findByAuthor(authorId: string | Types.ObjectId): Promise<IPostDocument[]> {
    return PostModel.find({ author: authorId })
      .populate('author', 'username email')
      .sort({ createdAt: -1 });
  }

  async deleteById(id: string | Types.ObjectId): Promise<IPostDocument | null> {
    return PostModel.findByIdAndDelete(id);
  }
}