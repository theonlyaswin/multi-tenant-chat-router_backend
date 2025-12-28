import { Request, Response } from 'express';
import { AIService } from '../services/aiService';
import { getIO } from '../socket';
import { Tenant } from '../models/Tenant';
import { Conversation } from '../models/Conversation';
import { Message } from '../models/Message';

// const prisma = new PrismaClient(); // Removed


export class WebhookController {

    static async handleIncomingMessage(req: Request, res: Response) {
        try {
            const { tenantId, apiKey, customerName, customerContact, content } = req.body;

            if ((!tenantId && !apiKey) || !content || !customerContact) {
                return res.status(400).json({ error: 'Missing required fields' });
            }

            // Verify tenant exists
            let tenant;
            if (apiKey) {
                tenant = await Tenant.findOne({ apiKey });
            } else if (tenantId) {
                tenant = await Tenant.findById(tenantId);
            }

            if (!tenant) {
                return res.status(404).json({ error: 'Tenant not found' });
            }

            // Classify Intent
            const department = await AIService.classifyIntent(content);
            console.log(`Classified message "${content}" to ${department}`);

            // Find or Create Conversation
            // Logic: Find an existing OPEN conversation for this customer/tenant
            // Find or Create Conversation
            // Logic: Find an existing OPEN conversation for this customer/tenant
            let conversation = await Conversation.findOne({
                tenantId: tenant.id,
                customerContact,
                status: { $in: ['OPEN', 'IN_PROGRESS'] }
            });

            if (!conversation) {
                conversation = await Conversation.create({
                    tenantId: tenant.id,
                    customerName: customerName || 'Unknown',
                    customerContact,
                    department: department.toString(),
                    status: 'OPEN'
                });
            } else {
                // Optional: Update department if AI re-classifies differently? 
                // For now, keep original assignment or let agent re-assign.
            }

            // Create Message
            // Create Message
            const message = await Message.create({
                content,
                senderType: 'CUSTOMER',
                conversationId: conversation.id
            });

            // Emit Socket Event
            // Room: tenant_{id}
            getIO().to(`tenant_${tenantId}`).emit('new_message', {
                conversationId: conversation.id,
                message,
                department
            });

            return res.status(200).json({
                success: true,
                data: { conversationId: conversation.id, messageId: message.id, department }
            });

        } catch (error) {
            console.error('Webhook Error:', error);
            return res.status(500).json({ error: 'Internal Server Error' });
        }
    }
}
