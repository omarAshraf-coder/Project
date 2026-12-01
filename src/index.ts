import express, { Request, Response, NextFunction } from 'express';
import userRouter from './modules/user/user.router';
import notificationRouter from './modules/notification/notification.router';
import messageRouter from './modules/message/message.router';
import postRouter from './modules/post/post.router';
import commentRouter from './modules/comment/comment.router';
import { connectDB } from './database/connection';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.use('/users', userRouter);
app.use('/auth', userRouter);
app.use('/notifications', notificationRouter);
app.use('/messages', messageRouter);
app.use('/posts', postRouter);
app.use('/posts/:postId/comments', commentRouter);
app.use('/comments', commentRouter);

app.get('/', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok', message: 'Saraha API is running' });
});

app.use((_req: Request, res: Response) => {
  res.status(404).json({ message: 'Route not found' });
});

app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(err?.status || 500).json({
    message: err?.message || 'Internal server error',
  });
});

const startServer = async () => {
  try {
    if (typeof connectDB === 'function') {
      await connectDB();
    }
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();