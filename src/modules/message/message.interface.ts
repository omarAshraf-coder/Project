import { Types } from 'mongoose';

export type IdentityRequestStatus = 'none' | 'pending' | 'accepted' | 'rejected';

export interface IConversationMessage {
  _id?: Types.ObjectId;
  senderId: Types.ObjectId | string;
  content: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IMessage {
  _id?: Types.ObjectId;
  messageContent: string;
  receiverId: Types.ObjectId | string;
  senderId?: Types.ObjectId | string | null;
  identityRequested: boolean;
  requestStatus: IdentityRequestStatus;
  conversation: IConversationMessage[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface SendAnonymousMessageInput {
  receiverId: string;
  messageContent: string;
  senderId?: string | null;
}

export interface RespondIdentityInput {
  messageId: string;
  action: 'accept' | 'accepted' | 'reject' | 'rejected';
  currentUserId?: string;
}

export interface SendConversationInput {
  messageId: string;
  senderId: string;
  content: string;
}