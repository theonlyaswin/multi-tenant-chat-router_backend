import mongoose from 'mongoose';
import { connectDB } from './db';
import { Tenant } from './models/Tenant';
import { User } from './models/User';
import dotenv from 'dotenv';

dotenv.config();

async function main() {
    await connectDB();
    console.log('Start seeding ...');

    // Create Tenant 1
    let tenant1 = await Tenant.findOne({ apiKey: 'tenant-1-key' });
    if (!tenant1) {
        tenant1 = await Tenant.create({
            name: 'TechCorp',
            apiKey: 'tenant-1-key',
        });
        console.log('Created Tenant 1');
    }

    // Create Tenant 2
    let tenant2 = await Tenant.findOne({ apiKey: 'tenant-2-key' });
    if (!tenant2) {
        tenant2 = await Tenant.create({
            name: 'FashionStore',
            apiKey: 'tenant-2-key',
        });
        console.log('Created Tenant 2');
    }

    // Create Users for Tenant 1
    // Check if exists first to avoid duplicates or error on unique email
    const agentEmail = 'agent1@techcorp.com';
    let agent1 = await User.findOne({ email: agentEmail });
    if (!agent1 && tenant1) {
        await User.create({
            email: agentEmail,
            password: 'password123',
            role: 'AGENT',
            department: 'SALES',
            tenantId: tenant1.id,
        });
        console.log('Created Agent 1');
    }

    const supportEmail = 'support@techcorp.com';
    let support = await User.findOne({ email: supportEmail });
    if (!support && tenant1) {
        await User.create({
            email: supportEmail,
            password: 'password123',
            role: 'AGENT',
            department: 'SUPPORT',
            tenantId: tenant1.id,
        });
        console.log('Created Support Agent');
    }

    console.log('Seeding finished.');
    await mongoose.disconnect();
}

main().catch((e) => {
    console.error(e);
    process.exit(1);
});
