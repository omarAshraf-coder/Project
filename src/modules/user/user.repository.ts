import { Types } from 'mongoose';
import { UserModel } from './user.model';
import { IUser, IUserDocument } from './user.interface';

export class UserRepository {
  async findById(id: string | Types.ObjectId): Promise<IUserDocument | null> {
    return UserModel.findById(id);
  }

  async findByEmail(email: string): Promise<IUserDocument | null> {
    return UserModel.findOne({ email: email.toLowerCase().trim() });
  }

  async create(data: Partial<IUser>): Promise<IUserDocument> {
    const user = new UserModel(data);
    return user.save();
  }

  async updateById(
    id: string | Types.ObjectId,
    data: Partial<IUser>
  ): Promise<IUserDocument | null> {
    return UserModel.findByIdAndUpdate(id, data, { new: true });
  }

  async followUser(
    currentUserId: string | Types.ObjectId,
    targetUserId: string | Types.ObjectId
  ): Promise<void> {
    await UserModel.findByIdAndUpdate(currentUserId, {
      $addToSet: { following: targetUserId },
    });
    await UserModel.findByIdAndUpdate(targetUserId, {
      $addToSet: { followers: currentUserId },
    });
  }

  async unfollowUser(
    currentUserId: string | Types.ObjectId,
    targetUserId: string | Types.ObjectId
  ): Promise<void> {
    await UserModel.findByIdAndUpdate(currentUserId, {
      $pull: { following: targetUserId },
    });
    await UserModel.findByIdAndUpdate(targetUserId, {
      $pull: { followers: currentUserId },
    });
  }
}