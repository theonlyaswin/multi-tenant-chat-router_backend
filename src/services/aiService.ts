export enum Department {
    SALES = 'SALES',
    SUPPORT = 'SUPPORT',
    BILLING = 'BILLING',
    GENERAL = 'GENERAL'
}

export class AIService {
    // In a real app, this would call OpenAI/Gemini API
    static async classifyIntent(message: string): Promise<Department> {
        const lowerMsg = message.toLowerCase();

        // Simulate AI latency
        await new Promise(resolve => setTimeout(resolve, 500));

        if (lowerMsg.includes('buy') || lowerMsg.includes('price') || lowerMsg.includes('cost') || lowerMsg.includes('product')) {
            return Department.SALES;
        }

        if (lowerMsg.includes('help') || lowerMsg.includes('issue') || lowerMsg.includes('broken') || lowerMsg.includes('error')) {
            return Department.SUPPORT;
        }

        if (lowerMsg.includes('bill') || lowerMsg.includes('invoice') || lowerMsg.includes('refund') || lowerMsg.includes('payment')) {
            return Department.BILLING;
        }

        return Department.GENERAL;
    }
}
