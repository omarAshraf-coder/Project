import mongoose, { Schema, model, Model } from 'mongoose';
import { IMessage, IConversationMessage } from './message.interface';

const conversationMessageSchema = new Schema<IConversationMessage>(
  {
    senderId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);

const messageSchema = new Schema<IMessage>(
  {
    messageContent: { type: String, required: true, trim: true },
    receiverId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    senderId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      select: false,
    },
    identityRequested: { type: Boolean, default: false },
    requestStatus: {
      type: String,
      enum: ['none', 'pending', 'accepted', 'rejected'],
      default: 'none',
    },
    conversation: {
      type: [conversationMessageSchema],
      default: [],
    },
  },
  { timestamps: true }
);

export const Message: Model<IMessage> =
  mongoose.models.Message || model<IMessage>('Message', messageSchema);