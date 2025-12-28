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
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIService = exports.Department = void 0;
var Department;
(function (Department) {
    Department["SALES"] = "SALES";
    Department["SUPPORT"] = "SUPPORT";
    Department["BILLING"] = "BILLING";
    Department["GENERAL"] = "GENERAL";
})(Department || (exports.Department = Department = {}));
class AIService {
    // In a real app, this would call OpenAI/Gemini API
    static classifyIntent(message) {
        return __awaiter(this, void 0, void 0, function* () {
            const lowerMsg = message.toLowerCase();
            // Simulate AI latency
            yield new Promise(resolve => setTimeout(resolve, 500));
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
        });
    }
}
exports.AIService = AIService;
