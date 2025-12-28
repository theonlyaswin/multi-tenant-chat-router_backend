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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const db_1 = require("./db");
const Tenant_1 = require("./models/Tenant");
const User_1 = require("./models/User");
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
function main() {
    return __awaiter(this, void 0, void 0, function* () {
        yield (0, db_1.connectDB)();
        console.log('Start seeding ...');
        // Create Tenant 1
        let tenant1 = yield Tenant_1.Tenant.findOne({ apiKey: 'tenant-1-key' });
        if (!tenant1) {
            tenant1 = yield Tenant_1.Tenant.create({
                name: 'TechCorp',
                apiKey: 'tenant-1-key',
            });
            console.log('Created Tenant 1');
        }
        // Create Tenant 2
        let tenant2 = yield Tenant_1.Tenant.findOne({ apiKey: 'tenant-2-key' });
        if (!tenant2) {
            tenant2 = yield Tenant_1.Tenant.create({
                name: 'FashionStore',
                apiKey: 'tenant-2-key',
            });
            console.log('Created Tenant 2');
        }
        // Create Users for Tenant 1
        // Check if exists first to avoid duplicates or error on unique email
        const agentEmail = 'agent1@techcorp.com';
        let agent1 = yield User_1.User.findOne({ email: agentEmail });
        if (!agent1 && tenant1) {
            yield User_1.User.create({
                email: agentEmail,
                password: 'password123',
                role: 'AGENT',
                department: 'SALES',
                tenantId: tenant1.id,
            });
            console.log('Created Agent 1');
        }
        const supportEmail = 'support@techcorp.com';
        let support = yield User_1.User.findOne({ email: supportEmail });
        if (!support && tenant1) {
            yield User_1.User.create({
                email: supportEmail,
                password: 'password123',
                role: 'AGENT',
                department: 'SUPPORT',
                tenantId: tenant1.id,
            });
            console.log('Created Support Agent');
        }
        console.log('Seeding finished.');
        yield mongoose_1.default.disconnect();
    });
}
main().catch((e) => {
    console.error(e);
    process.exit(1);
});
