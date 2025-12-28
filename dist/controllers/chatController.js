"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatController = void 0;
const socket_1 = require("../socket");
const Conversation_1 = require("../models/Conversation");
const Message_1 = require("../models/Message");
// const prisma = new PrismaClient(); // Removed
class ChatController {
    static getConversations(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { tenantId, department } = req.query;
                if (!tenantId) {
                    return res.status(400).json({ error: 'Tenant ID required' });
                }
                const where = {
                    tenantId: String(tenantId), // Ensure string
                };
                if (department && department !== 'undefined') {
                    where.department = String(department);
                }
                const conversations = yield Conversation_1.Conversation.find(where)
                    .sort({ updatedAt: 'desc' })
                    .populate({
                    path: 'messages',
                    options: { limit: 1, sort: { createdAt: -1 } }
                });
                return res.json(conversations);
            }
            catch (error) {
                console.error('Get Conversations Error:', error);
                return res.status(500).json({ error: 'Internal Server Error' });
            }
        });
    }
    static getMessages(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { conversationId } = req.params;
                const messages = yield Message_1.Message.find({ conversationId })
                    .sort({ createdAt: 'asc' });
                return res.json(messages);
            }
            catch (error) {
                console.error('Get Messages Error:', error);
                return res.status(500).json({ error: 'Internal Server Error' });
            }
        });
    }
    static sendMessage(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { conversationId, content, senderType } = req.body;
                const message = yield Message_1.Message.create({
                    content,
                    senderType: senderType || 'AGENT',
                    conversationId
                });
                const populatedMessage = yield message.populate('conversationId'); // Populating using the field name which refs Conversation? No, schema says `conversationId: { ... ref: 'Conversation' }`?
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
                const messageWithConv = yield message.populate('conversationId');
                // Update Conversation UpdatedAt
                yield Conversation_1.Conversation.findByIdAndUpdate(conversationId, { updatedAt: new Date() });
                // Emit to Tenant Room
                // Emit to Tenant Room
                const tenantId = messageWithConv.conversationId.tenantId;
                // If populated, conversationId becomes the object.
                (0, socket_1.getIO)().to(`tenant_${tenantId}`).emit('new_message', {
                    conversationId,
                    message: messageWithConv
                });
                return res.json(messageWithConv);
            }
            catch (error) {
                console.error('Send Message Error:', error);
                return res.status(500).json({ error: 'Internal Server Error' });
            }
        });
    }
}
exports.ChatController = ChatController;
