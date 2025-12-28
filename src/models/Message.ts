import mongoose from 'mongoose';
import { randomUUID } from 'crypto';

const messageSchema = new mongoose.Schema({
    _id: { type: String, default: () => randomUUID() },
    content: { type: String, required: true },
    senderType: { type: String, required: true }, // "CUSTOMER", "AGENT", "SYSTEM"
    conversationId: { type: String, required: true, ref: 'Conversation' },
    createdAt: { type: Date, default: Date.now },
}, {
    toJSON: {
        virtuals: true,
        transform: function (doc, ret: any) {
            ret.id = ret._id;
            delete ret._id;
            delete ret.__v;
        }
    },
    toObject: { virtuals: true }
});

export const Message = mongoose.model('Message', messageSchema);
