import { Request, Response } from 'express';
import { User } from '../models/User';
import { Tenant } from '../models/Tenant';

export class AuthController {

    static async login(req: Request, res: Response) {
        try {
            const { email, password, apiKey } = req.body;

            if (!email || !password) {
                return res.status(400).json({ error: 'Email and password required' });
            }

            // Find user
            const user = await User.findOne({ email });
            if (!user) {
                return res.status(401).json({ error: 'Invalid credentials' });
            }

            // Verify password (plaintext check for demo)
            if (user.password !== password) {
                return res.status(401).json({ error: 'Invalid credentials' });
            }

            // Optional: Verify Tenant matches API Key if provided
            if (apiKey) {
                const tenant = await Tenant.findById(user.tenantId);
                if (!tenant || tenant.apiKey !== apiKey) {
                    return res.status(401).json({ error: 'API Key does not match user tenant' });
                }
            }

            // Return user details
            return res.json({
                id: user.id,
                email: user.email,
                role: user.role,
                department: user.department,
                tenantId: user.tenantId
            });

        } catch (error) {
            console.error('Login Error:', error);
            return res.status(500).json({ error: 'Internal Server Error' });
        }
    }
}
