"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Conversation = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const crypto_1 = require("crypto");
const conversationSchema = new mongoose_1.default.Schema({
    _id: { type: String, default: () => (0, crypto_1.randomUUID)() },
    customerName: { type: String },
    customerContact: { type: String, required: true },
    status: { type: String, default: "OPEN" },
    department: { type: String, required: true },
    tenantId: { type: String, required: true, ref: 'Tenant' },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
}, {
    timestamps: true, // handles createdAt and updatedAt automatically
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
conversationSchema.virtual('messages', {
    ref: 'Message',
    localField: '_id',
    foreignField: 'conversationId'
});
exports.Conversation = mongoose_1.default.model('Conversation', conversationSchema);
