import { Router } from 'express';
import { ChatController } from '../controllers/chatController';

const router = Router();

router.get('/conversations', (req, res) => ChatController.getConversations(req, res));
router.get('/conversations/:conversationId/messages', (req, res) => ChatController.getMessages(req, res));
router.post('/messages', (req, res) => ChatController.sendMessage(req, res));

export default router;
