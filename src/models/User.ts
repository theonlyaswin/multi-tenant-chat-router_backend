import mongoose from 'mongoose';
import { randomUUID } from 'crypto';

const userSchema = new mongoose.Schema({
    _id: { type: String, default: () => randomUUID() },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, required: true }, // "ADMIN", "AGENT"
    department: { type: String }, // "SALES", "SUPPORT", etc.
    tenantId: { type: String, required: true, ref: 'Tenant' },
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

export const User = mongoose.model('User', userSchema);
