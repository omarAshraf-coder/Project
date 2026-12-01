import mongoose, { Types } from 'mongoose';
import { MessageRepository } from './message.repository';
import {
  SendAnonymousMessageInput,
  RespondIdentityInput,
  SendConversationInput,
} from './message.interface';

export class MessageService {
  private repo: MessageRepository;

  constructor(repo = new MessageRepository()) {
    this.repo = repo;
  }

  private getUserModel() {
    return mongoose.models.User;
  }

  async sendAnonymousMessage(input: SendAnonymousMessageInput) {
    const { receiverId, messageContent, senderId } = input;

    if (!receiverId || !messageContent || !messageContent.trim()) {
      throw { status: 400, message: 'receiverId and messageContent are required' };
    }

    if (!Types.ObjectId.isValid(receiverId)) {
      throw { status: 400, message: 'Invalid receiverId' };
    }

    const User = this.getUserModel();
    if (User) {
      const receiver = await User.findById(receiverId).select('_id').lean();
      if (!receiver) {
        throw { status: 404, message: 'Receiver not found' };
      }
    }

    const validSenderId =
      senderId && Types.ObjectId.isValid(senderId) ? senderId : null;

    const created = await this.repo.createMessage({
      receiverId,
      messageContent: messageContent.trim(),
      senderId: validSenderId,
      identityRequested: false,
      requestStatus: 'none',
      conversation: [],
    });

    return {
      id: created._id,
      receiverId: created.receiverId,
      messageContent: created.messageContent,
      identityRequested: created.identityRequested,
      requestStatus: created.requestStatus,
      createdAt: created.createdAt,
    };
  }

  async getInbox(receiverId: string) {
    if (!receiverId || !Types.ObjectId.isValid(receiverId)) {
      throw { status: 400, message: 'Valid userId is required' };
    }

    const messages = await this.repo.findInboxByReceiver(receiverId);
    const User = this.getUserModel();

    return Promise.all(
      messages.map(async (msg: any) => {
        let sender: any = null;
        if (msg.requestStatus === 'accepted' && msg.senderId && User) {
          sender = await User.findById(msg.senderId).select('name email username').lean();
        }
        return {
          _id: msg._id,
          messageContent: msg.messageContent,
          receiverId: msg.receiverId,
          identityRequested: msg.identityRequested,
          requestStatus: msg.requestStatus,
          sender: msg.requestStatus === 'accepted' ? sender || { id: msg.senderId } : null,
          conversationCount: Array.isArray(msg.conversation) ? msg.conversation.length : 0,
          createdAt: msg.createdAt,
        };
      })
    );
  }

  async requestSenderIdentity(messageId: string, currentUserId?: string) {
    if (!messageId) {
      throw { status: 400, message: 'messageId is required' };
    }

    const message = await this.repo.findById(messageId, true);
    if (!message) {
      throw { status: 404, message: 'Message not found' };
    }

    if (currentUserId && String(message.receiverId) !== String(currentUserId)) {
      throw { status: 403, message: 'Only the receiver can request sender identity' };
    }

    if (message.requestStatus === 'accepted') {
      return {
        messageId: message._id,
        identityRequested: true,
        requestStatus: 'accepted',
      };
    }

    message.identityRequested = true;
    message.requestStatus = 'pending';
    await this.repo.saveMessage(message);

    return {
      messageId: message._id,
      identityRequested: message.identityRequested,
      requestStatus: message.requestStatus,
    };
  }

  async getIdentityRequests(userId: string) {
    if (!userId || !Types.ObjectId.isValid(userId)) {
      throw { status: 400, message: 'Valid userId is required' };
    }

    const requests = await this.repo.findIdentityRequestsForUser(userId);
    const User = this.getUserModel();

    return Promise.all(
      requests.map(async (item: any) => {
        let senderInfo: any = null;
        if (item.requestStatus === 'accepted' && item.senderId && User) {
          senderInfo = await User.findById(item.senderId).select('name email username').lean();
        }
        return {
          messageId: item._id,
          messageContent: item.messageContent,
          receiverId: item.receiverId,
          requestStatus: item.requestStatus,
          sender: item.requestStatus === 'accepted' ? senderInfo || { id: item.senderId } : null,
          updatedAt: item.updatedAt,
        };
      })
    );
  }

  async respondToIdentityRequest(input: RespondIdentityInput) {
    const { messageId, action, currentUserId } = input;
    const normalized = String(action || '').toLowerCase();

    if (!messageId || !['accept', 'accepted', 'reject', 'rejected'].includes(normalized)) {
      throw {
        status: 400,
        message: 'messageId and valid action (accept / reject) are required',
      };
    }

    const message = await this.repo.findById(messageId, true);
    if (!message) {
      throw { status: 404, message: 'Message not found' };
    }

    if (currentUserId && String(message.receiverId) !== String(currentUserId)) {
      throw {
        status: 403,
        message: 'Only the receiver can accept or reject identity requests',
      };
    }

    const isAccepted = normalized === 'accept' || normalized === 'accepted';
    message.identityRequested = true;
    message.requestStatus = isAccepted ? 'accepted' : 'rejected';
    await this.repo.saveMessage(message);

    let senderInfo: any = null;
    const User = this.getUserModel();
    if (isAccepted && message.senderId && User) {
      senderInfo = await User.findById(message.senderId).select('name email username').lean();
    }

    return {
      messageId: message._id,
      requestStatus: message.requestStatus,
      conversationEnabled: isAccepted,
      sender: isAccepted ? senderInfo || { id: message.senderId } : null,
    };
  }

  private verifyConversationParticipant(message: any, userId: string) {
    if (!userId || !Types.ObjectId.isValid(userId)) {
      throw { status: 401, message: 'Authenticated userId is required' };
    }

    const isReceiver = String(message.receiverId) === String(userId);
    const isSender = message.senderId && String(message.senderId) === String(userId);

    if (!isReceiver && !isSender) {
      throw {
        status: 403,
        message: 'Only the sender and receiver can access or send messages in this conversation',
      };
    }
  }

  async sendConversationMessage(input: SendConversationInput) {
    const { messageId, senderId, content } = input;

    if (!messageId || !content || !content.trim()) {
      throw { status: 400, message: 'messageId and content are required' };
    }

    const message = await this.repo.findById(messageId, true);
    if (!message) {
      throw { status: 404, message: 'Message not found' };
    }

    if (message.requestStatus !== 'accepted') {
      throw {
        status: 403,
        message: 'Conversation is only available after identity request is accepted',
      };
    }

    this.verifyConversationParticipant(message, senderId);

    message.conversation.push({
      senderId: new Types.ObjectId(senderId),
      content: content.trim(),
    });

    await this.repo.saveMessage(message);

    return {
      messageId: message._id,
      conversation: message.conversation,
    };
  }

  async getConversation(messageId: string, userId: string) {
    if (!messageId) {
      throw { status: 400, message: 'messageId is required' };
    }

    const message = await this.repo.findById(messageId, true);
    if (!message) {
      throw { status: 404, message: 'Message not found' };
    }

    if (message.requestStatus !== 'accepted') {
      throw {
        status: 403,
        message: 'Conversation is only available after identity request is accepted',
      };
    }

    this.verifyConversationParticipant(message, userId);

    return {
      messageId: message._id,
      originalMessage: message.messageContent,
      requestStatus: message.requestStatus,
      conversation: message.conversation,
    };
  }
}