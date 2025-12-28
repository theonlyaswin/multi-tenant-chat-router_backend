"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.User = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const crypto_1 = require("crypto");
const userSchema = new mongoose_1.default.Schema({
    _id: { type: String, default: () => (0, crypto_1.randomUUID)() },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, required: true }, // "ADMIN", "AGENT"
    department: { type: String }, // "SALES", "SUPPORT", etc.
    tenantId: { type: String, required: true, ref: 'Tenant' },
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
exports.User = mongoose_1.default.model('User', userSchema);
