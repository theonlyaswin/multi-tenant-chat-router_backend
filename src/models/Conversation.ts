import mongoose from 'mongoose';
import { randomUUID } from 'crypto';

const conversationSchema = new mongoose.Schema({
    _id: { type: String, default: () => randomUUID() },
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
        transform: function (doc, ret: any) {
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

export const Conversation = mongoose.model('Conversation', conversationSchema);
