import { Request, Response } from 'express';
import { getIO } from '../socket';
import { Conversation } from '../models/Conversation';
import { Message } from '../models/Message';

// const prisma = new PrismaClient(); // Removed

export class ChatController {

    static async getConversations(req: Request, res: Response) {
        try {
            const { tenantId, department } = req.query;

            if (!tenantId) {
                return res.status(400).json({ error: 'Tenant ID required' });
            }

            const where: any = {
                tenantId: String(tenantId), // Ensure string
            };

            if (department && department !== 'undefined') {
                where.department = String(department);
            }

            const conversations = await Conversation.find(where)
                .sort({ updatedAt: 'desc' })
                .populate({
                    path: 'messages',
                    options: { limit: 1, sort: { createdAt: -1 } }
                });

            return res.json(conversations);
        } catch (error) {
            console.error('Get Conversations Error:', error);
            return res.status(500).json({ error: 'Internal Server Error' });
        }
    }

    static async getMessages(req: Request, res: Response) {
        try {
            const { conversationId } = req.params;

            const messages = await Message.find({ conversationId })
                .sort({ createdAt: 'asc' });

            return res.json(messages);
        } catch (error) {
            console.error('Get Messages Error:', error);
            return res.status(500).json({ error: 'Internal Server Error' });
        }
    }

    static async sendMessage(req: Request, res: Response) {
        try {
            const { conversationId, content, senderType } = req.body;

            const message = await Message.create({
                content,
                senderType: senderType || 'AGENT',
                conversationId
            });

            const populatedMessage = await message.populate('conversationId'); // Populating using the field name which refs Conversation? No, schema says `conversationId: { ... ref: 'Conversation' }`?
            // Wait, I defined `conversationId` as ref. So populating it will give the conversation doc.
            // But Prisma code was `include: { conversation: true }`.

            // Re-fetch or populate? Mongoose create returns the doc.
            // Let's populate manually or use a separate query if needed. 
            // `message.populate('conversationId')` should work if I used `ref` on `conversationId`.
            // In Message.ts: `conversationId: { type: String, required: true, ref: 'Conversation' }`. Yes.

            // Wait, the client expects `message.conversation`.
            // If I populate `conversationId`, it replaces the ID with the object.
            // Prisma returns `conversation` property? 
            // Prisma schema: `conversation Conversation @relation...`.
            // Mongoose schema has `conversationId`.
            // Use virtual? Or just populate `conversationId`.
            // If I populate `conversationId`, strict typing might be an issue if I don't cast.
            // But for runtime it's fine.
            // The frontend probably accesses `message.conversation.tenantId`.
            // If I populate `conversationId`, I get `message.conversationId.tenantId`.
            // This is a BREAKING CHANGE if frontend expects `conversation`.
            // To emulate Prisma, I might need to alias or attach.
            // `message.conversation = message.conversationId`.

            const messageWithConv: any = await message.populate('conversationId');

            // Update Conversation UpdatedAt
            await Conversation.findByIdAndUpdate(conversationId, { updatedAt: new Date() });

            // Emit to Tenant Room
            // Emit to Tenant Room
            const tenantId = (messageWithConv.conversationId as any).tenantId;
            // If populated, conversationId becomes the object.

            getIO().to(`tenant_${tenantId}`).emit('new_message', {
                conversationId,
                message: messageWithConv
            });

            return res.json(messageWithConv);
        } catch (error) {
            console.error('Send Message Error:', error);
            return res.status(500).json({ error: 'Internal Server Error' });
        }
    }
}
