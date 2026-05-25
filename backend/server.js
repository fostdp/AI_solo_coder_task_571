require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const { protect } = require('./middleware/authMiddleware');
const schedulerService = require('./services/schedulerService');

const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/tasks');
const assessmentRoutes = require('./routes/assessment');
const statsRoutes = require('./routes/stats');
const strategyRoutes = require('./routes/strategyRoutes');
const pushRoutes = require('./routes/pushRoutes');

connectDB();

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/tasks', protect, taskRoutes);
app.use('/api/assessment', assessmentRoutes);
app.use('/api/stats', protect, statsRoutes);
app.use('/api/strategy', protect, strategyRoutes);
app.use('/api/push', pushRoutes);

app.get('/api/health', (req, res) => {
  res.json({
    message: '拖延行为干预应用API运行正常',
    scheduler: schedulerService.isRunning ? '运行中' : '未启动',
    vapidConfigured: !!process.env.VAPID_PUBLIC_KEY
  });
});

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`服务器运行在端口 ${PORT}`);
  
  if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
    schedulerService.start();
  } else {
    console.log('[Scheduler] VAPID密钥未配置，调度器未启动');
  }
});

process.on('SIGTERM', () => {
  console.log('收到SIGTERM信号，优雅关闭');
  schedulerService.stop();
  server.close(() => {
    console.log('服务器已关闭');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('收到SIGINT信号，优雅关闭');
  schedulerService.stop();
  server.close(() => {
    console.log('服务器已关闭');
    process.exit(0);
  });
});

module.exports = app;
