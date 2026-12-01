import { Types } from 'mongoose';
import { CommentModel } from './comment.model';
import { IComment, ICommentDocument } from './comment.interface';

export class CommentRepository {
  async create(data: Partial<IComment>): Promise<ICommentDocument> {
    const comment = new CommentModel(data);
    return comment.save();
  }

  async findByPost(postId: string | Types.ObjectId): Promise<ICommentDocument[]> {
    return CommentModel.find({ post: postId })
      .populate('author', 'username email')
      .sort({ createdAt: 1 });
  }

  async findById(id: string | Types.ObjectId): Promise<ICommentDocument | null> {
    return CommentModel.findById(id).populate('author', 'username email');
  }

  async deleteById(id: string | Types.ObjectId): Promise<ICommentDocument | null> {
    return CommentModel.findByIdAndDelete(id);
  }
}