import { Router } from 'express';
import {
  sendAnonymousMessage,
  getInboxMessages,
  requestSenderIdentity,
  getIdentityRequests,
  respondToIdentityRequest,
  sendConversationMessage,
  getConversation,
} from './message.controller';

const router = Router();

router.post('/send', sendAnonymousMessage);
router.get('/inbox', getInboxMessages);
router.get('/inbox/:userId', getInboxMessages);

router.post('/request-identity', requestSenderIdentity);
router.post('/:messageId/request-identity', requestSenderIdentity);

router.get('/identity-requests', getIdentityRequests);
router.get('/identity-requests/:userId', getIdentityRequests);

router.post('/respond-identity', respondToIdentityRequest);
router.post('/:messageId/respond-identity', respondToIdentityRequest);

router.post('/conversation', sendConversationMessage);
router.post('/:messageId/conversation', sendConversationMessage);
router.get('/:messageId/conversation', getConversation);

export default router;