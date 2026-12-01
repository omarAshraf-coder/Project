import { Request, Response } from 'express';
import { MessageService } from './message.service';

const messageService = new MessageService();

const asString = (value: unknown): string => {
  if (Array.isArray(value)) {
    return typeof value[0] === 'string' ? value[0] : '';
  }
  return typeof value === 'string' ? value : '';
};

const extractUserId = (req: Request): string => {
  const authUser = (req as any).user;
  return (
    asString(authUser?._id) ||
    asString(authUser?.id) ||
    asString(authUser?.userId) ||
    asString(req.body?.userId) ||
    asString(req.body?.senderId) ||
    asString(req.query?.userId)
  );
};

export const sendAnonymousMessage = async (req: Request, res: Response) => {
  try {
    const authUser = (req as any).user;
    const senderId =
      asString(authUser?._id) ||
      asString(authUser?.id) ||
      asString(authUser?.userId) ||
      asString(req.body?.senderId) ||
      null;

    const result = await messageService.sendAnonymousMessage({
      receiverId: asString(req.body?.receiverId),
      messageContent: asString(req.body?.messageContent || req.body?.content),
      senderId,
    });

    return res.status(201).json({
      message: 'Anonymous message sent successfully',
      data: result,
    });
  } catch (error: any) {
    return res.status(error?.status || 500).json({
      message: error?.message || 'Internal server error',
    });
  }
};

export const getInboxMessages = async (req: Request, res: Response) => {
  try {
    const receiverId = asString(req.params?.userId) || extractUserId(req);
    const data = await messageService.getInbox(receiverId);
    return res.status(200).json({ data });
  } catch (error: any) {
    return res.status(error?.status || 500).json({
      message: error?.message || 'Internal server error',
    });
  }
};

export const requestSenderIdentity = async (req: Request, res: Response) => {
  try {
    const messageId =
      asString(req.params?.messageId) || asString(req.body?.messageId);
    const currentUserId = extractUserId(req) || undefined;
    const data = await messageService.requestSenderIdentity(
      messageId,
      currentUserId
    );
    return res.status(200).json({
      message: 'Identity request sent',
      data,
    });
  } catch (error: any) {
    return res.status(error?.status || 500).json({
      message: error?.message || 'Internal server error',
    });
  }
};

export const getIdentityRequests = async (req: Request, res: Response) => {
  try {
    const userId = asString(req.params?.userId) || extractUserId(req);
    const data = await messageService.getIdentityRequests(userId);
    return res.status(200).json({ data });
  } catch (error: any) {
    return res.status(error?.status || 500).json({
      message: error?.message || 'Internal server error',
    });
  }
};

export const respondToIdentityRequest = async (req: Request, res: Response) => {
  try {
    const messageId =
      asString(req.params?.messageId) || asString(req.body?.messageId);
    const action = asString(req.body?.action || req.body?.status) as
      | 'accept'
      | 'accepted'
      | 'reject'
      | 'rejected';
    const currentUserId = extractUserId(req) || undefined;

    const data = await messageService.respondToIdentityRequest({
      messageId,
      action,
      currentUserId,
    });

    return res.status(200).json({
      message: `Identity request ${data.requestStatus}`,
      data,
    });
  } catch (error: any) {
    return res.status(error?.status || 500).json({
      message: error?.message || 'Internal server error',
    });
  }
};

export const sendConversationMessage = async (req: Request, res: Response) => {
  try {
    const messageId =
      asString(req.params?.messageId) || asString(req.body?.messageId);
    const senderId = extractUserId(req);
    const content = asString(req.body?.content || req.body?.messageContent);

    const data = await messageService.sendConversationMessage({
      messageId,
      senderId,
      content,
    });

    return res.status(201).json({
      message: 'Conversation message sent',
      data,
    });
  } catch (error: any) {
    return res.status(error?.status || 500).json({
      message: error?.message || 'Internal server error',
    });
  }
};

export const getConversation = async (req: Request, res: Response) => {
  try {
    const messageId =
      asString(req.params?.messageId) || asString(req.query?.messageId);
    const userId = extractUserId(req);

    const data = await messageService.getConversation(messageId, userId);
    return res.status(200).json({ data });
  } catch (error: any) {
    return res.status(error?.status || 500).json({
      message: error?.message || 'Internal server error',
    });
  }
};