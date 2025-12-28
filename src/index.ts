import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server } from 'socket.io';
import webhookRoutes from './routes/webhookRoutes';
import chatRoutes from './routes/chatRoutes';
import authRoutes from './routes/authRoutes';

import { initSocket } from './socket';
import { connectDB } from './db';

dotenv.config();

connectDB();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: {
        origin: '*', // Allow all for now, lock down in production
        methods: ['GET', 'POST']
    }
});
initSocket(io);

app.use(cors());
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json());

app.use('/api/webhooks', webhookRoutes);
app.use('/api/auth', authRoutes);
app.use('/api', chatRoutes);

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
