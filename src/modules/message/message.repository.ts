import { Types } from 'mongoose';
import { Message } from './message.model';
import { IMessage } from './message.interface';

export class MessageRepository {
  async createMessage(data: Partial<IMessage>): Promise<IMessage> {
    const doc = await Message.create(data);
    return doc.toObject();
  }

  async findById(messageId: string, includeSender = false) {
    if (!Types.ObjectId.isValid(messageId)) return null;
    const query = Message.findById(messageId);
    if (includeSender) {
      query.select('+senderId');
    }
    return query.exec();
  }

  async findInboxByReceiver(receiverId: string) {
    if (!Types.ObjectId.isValid(receiverId)) return [];
    return Message.find({ receiverId }).sort({ createdAt: -1 }).lean().exec();
  }

  async findIdentityRequestsForUser(userId: string) {
    if (!Types.ObjectId.isValid(userId)) return [];
    return Message.find({
      identityRequested: true,
      $or: [{ receiverId: userId }, { senderId: userId }],
    })
      .select('+senderId')
      .sort({ updatedAt: -1 })
      .lean()
      .exec();
  }

  async saveMessage(doc: any) {
    return doc.save();
  }
}