"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const dotenv_1 = __importDefault(require("dotenv"));
const http_1 = require("http");
const socket_io_1 = require("socket.io");
const webhookRoutes_1 = __importDefault(require("./routes/webhookRoutes"));
const chatRoutes_1 = __importDefault(require("./routes/chatRoutes"));
const socket_1 = require("./socket");
const db_1 = require("./db");
dotenv_1.default.config();
(0, db_1.connectDB)();
const app = (0, express_1.default)();
const httpServer = (0, http_1.createServer)(app);
const io = new socket_io_1.Server(httpServer, {
    cors: {
        origin: '*', // Allow all for now, lock down in production
        methods: ['GET', 'POST']
    }
});
(0, socket_1.initSocket)(io);
app.use((0, cors_1.default)());
app.use((0, helmet_1.default)());
app.use((0, morgan_1.default)('dev'));
app.use(express_1.default.json());
app.use('/api/webhooks', webhookRoutes_1.default);
app.use('/api', chatRoutes_1.default);
// Root route
app.get('/', (req, res) => {
    res.json({ message: 'Multi-Tenant Chat Router API is running' });
});
// Socket.io connection
io.on('connection', (socket) => {
    console.log('New client connected', socket.id);
    socket.on('disconnect', () => {
        console.log('Client disconnected', socket.id);
    });
});
const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
