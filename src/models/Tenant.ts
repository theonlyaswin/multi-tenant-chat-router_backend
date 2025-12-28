import mongoose from 'mongoose';
import { randomUUID } from 'crypto';

const tenantSchema = new mongoose.Schema({
    _id: { type: String, default: () => randomUUID() },
    name: { type: String, required: true },
    apiKey: { type: String, unique: true, sparse: true },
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

export const Tenant = mongoose.model('Tenant', tenantSchema);
