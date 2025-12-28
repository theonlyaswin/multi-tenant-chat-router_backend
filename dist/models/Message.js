"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Message = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const crypto_1 = require("crypto");
const messageSchema = new mongoose_1.default.Schema({
    _id: { type: String, default: () => (0, crypto_1.randomUUID)() },
    content: { type: String, required: true },
    senderType: { type: String, required: true }, // "CUSTOMER", "AGENT", "SYSTEM"
    conversationId: { type: String, required: true, ref: 'Conversation' },
    createdAt: { type: Date, default: Date.now },
}, {
    toJSON: {
        virtuals: true,
        transform: function (doc, ret) {
            ret.id = ret._id;
            delete ret._id;
            delete ret.__v;
        }
    },
    toObject: { virtuals: true }
});
exports.Message = mongoose_1.default.model('Message', messageSchema);
