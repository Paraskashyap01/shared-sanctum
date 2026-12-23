import express from 'express';
import mongoose from 'mongoose';

export function createApp() {
  const app = express();

  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({
      success: true,
      data: {
        status: 'ok',
        db: mongoose.connection.readyState === 1 ? 'up' : 'down',
        uptime: process.uptime(),
      },
    });
  });

  return app;
}