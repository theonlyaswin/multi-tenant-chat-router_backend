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
exports.WebhookController = void 0;
const aiService_1 = require("../services/aiService");
const socket_1 = require("../socket");
const Tenant_1 = require("../models/Tenant");
const Conversation_1 = require("../models/Conversation");
const Message_1 = require("../models/Message");
// const prisma = new PrismaClient(); // Removed
class WebhookController {
    static handleIncomingMessage(req, res) {
        return __awaiter(this, void 0, void 0, function* () {
            try {
                const { tenantId, apiKey, customerName, customerContact, content } = req.body;
                if ((!tenantId && !apiKey) || !content || !customerContact) {
                    return res.status(400).json({ error: 'Missing required fields' });
                }
                // Verify tenant exists
                let tenant;
                if (apiKey) {
                    tenant = yield Tenant_1.Tenant.findOne({ apiKey });
                }
                else if (tenantId) {
                    tenant = yield Tenant_1.Tenant.findById(tenantId);
                }
                if (!tenant) {
                    return res.status(404).json({ error: 'Tenant not found' });
                }
                // Classify Intent
                const department = yield aiService_1.AIService.classifyIntent(content);
                console.log(`Classified message "${content}" to ${department}`);
                // Find or Create Conversation
                // Logic: Find an existing OPEN conversation for this customer/tenant
                // Find or Create Conversation
                // Logic: Find an existing OPEN conversation for this customer/tenant
                let conversation = yield Conversation_1.Conversation.findOne({
                    tenantId: tenant.id,
                    customerContact,
                    status: { $in: ['OPEN', 'IN_PROGRESS'] }
                });
                if (!conversation) {
                    conversation = yield Conversation_1.Conversation.create({
                        tenantId: tenant.id,
                        customerName: customerName || 'Unknown',
                        customerContact,
                        department: department.toString(),
                        status: 'OPEN'
                    });
                }
                else {
                    // Optional: Update department if AI re-classifies differently? 
                    // For now, keep original assignment or let agent re-assign.
                }
                // Create Message
                // Create Message
                const message = yield Message_1.Message.create({
                    content,
                    senderType: 'CUSTOMER',
                    conversationId: conversation.id
                });
                // Emit Socket Event
                // Room: tenant_{id}
                (0, socket_1.getIO)().to(`tenant_${tenantId}`).emit('new_message', {
                    conversationId: conversation.id,
                    message,
                    department
                });
                return res.status(200).json({
                    success: true,
                    data: { conversationId: conversation.id, messageId: message.id, department }
                });
            }
            catch (error) {
                console.error('Webhook Error:', error);
                return res.status(500).json({ error: 'Internal Server Error' });
            }
        });
    }
}
exports.WebhookController = WebhookController;
