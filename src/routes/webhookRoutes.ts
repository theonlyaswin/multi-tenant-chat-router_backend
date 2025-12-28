import { Router } from 'express';
import { WebhookController } from '../controllers/webhookController';

const router = Router();

router.post('/incoming', (req, res) => WebhookController.handleIncomingMessage(req, res));

export default router;
