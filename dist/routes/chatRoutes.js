"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const chatController_1 = require("../controllers/chatController");
const router = (0, express_1.Router)();
router.get('/conversations', (req, res) => chatController_1.ChatController.getConversations(req, res));
router.get('/conversations/:conversationId/messages', (req, res) => chatController_1.ChatController.getMessages(req, res));
router.post('/messages', (req, res) => chatController_1.ChatController.sendMessage(req, res));
exports.default = router;
