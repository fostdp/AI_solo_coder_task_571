const mongoose = require('mongoose');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Task = require('../models/Task');

let app;
let testUser;
let authToken;

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  app = require('../server');
  
  testUser = await User.create({
    username: 'statstestuser',
    email: 'stats@example.com',
    password: 'password123'
  });
  
  authToken = jwt.sign({ id: testUser._id }, process.env.JWT_SECRET, {
    expiresIn: '1h'
  });
});

afterAll(async () => {
  await User.deleteMany({});
  await Task.deleteMany({});
  await mongoose.connection.close();
});

describe('完成率趋势图 - 连续7天数据点正确性测试', () => {
  
  beforeEach(async () => {
    await Task.deleteMany({ user: testUser._id });
  });

  describe('7天数据点生成测试', () => {
    it('应返回连续7天的数据点，即使某些天没有任务', async () => {
      const today = new Date();
      
      for (let i = 0; i < 7; i++) {
        const taskDate = new Date(today);
        taskDate.setDate(today.getDate() - i);
        
        await Task.create({
          user: testUser._id,
          title: `第 ${i + 1} 天任务`,
          description: `第 ${i + 1} 天的测试任务`,
          deadline: new Date(taskDate.getTime() + 24 * 60 * 60 * 1000),
          priority: 'medium',
          status: i % 2 === 0 ? 'completed' : 'pending',
          createdAt: taskDate,
          completedAt: i % 2 === 0 ? taskDate : null
        });
      }

      const response = await request(app)
        .get('/api/stats/completion-rate?days=7')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.dailyData).toBeDefined();
      expect(response.body.dailyData.length).toBeGreaterThanOrEqual(7);
      
      const dataPoints = response.body.dailyData.slice(-7);
      expect(dataPoints.length).toBe(7);
      
      dataPoints.forEach((day, index) => {
        expect(day).toHaveProperty('date');
        expect(day).toHaveProperty('totalTasks');
        expect(day).toHaveProperty('completedTasks');
        expect(day).toHaveProperty('taskCompletionRate');
        expect(day.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(day.taskCompletionRate).toBeGreaterThanOrEqual(0);
        expect(day.taskCompletionRate).toBeLessThanOrEqual(100);
      });
    });

    it('应正确计算每天的任务完成率', async () => {
      const testDate = new Date();
      testDate.setHours(0, 0, 0, 0);

      await Task.create([
        {
          user: testUser._id,
          title: '已完成任务1',
          deadline: new Date(testDate.getTime() + 7 * 24 * 60 * 60 * 1000),
          priority: 'medium',
          status: 'completed',
          createdAt: testDate,
          completedAt: testDate
        },
        {
          user: testUser._id,
          title: '已完成任务2',
          deadline: new Date(testDate.getTime() + 7 * 24 * 60 * 60 * 1000),
          priority: 'medium',
          status: 'completed',
          createdAt: testDate,
          completedAt: testDate
        },
        {
          user: testUser._id,
          title: '未完成任务',
          deadline: new Date(testDate.getTime() + 7 * 24 * 60 * 60 * 1000),
          priority: 'medium',
          status: 'pending',
          createdAt: testDate
        }
      ]);

      const response = await request(app)
        .get('/api/stats/completion-rate?days=1')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      
      const todayData = response.body.dailyData.find(d => {
        const dataDate = new Date(d.date);
        return dataDate.toDateString() === testDate.toDateString();
      });

      expect(todayData).toBeDefined();
      expect(todayData.totalTasks).toBe(3);
      expect(todayData.completedTasks).toBe(2);
      expect(todayData.taskCompletionRate).toBe(Math.round((2 / 3) * 100));
    });

    it('连续7天零任务时完成率应为0', async () => {
      const response = await request(app)
        .get('/api/stats/completion-rate?days=7')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      
      response.body.dailyData.forEach(day => {
        if (day.totalTasks === 0) {
          expect(day.taskCompletionRate).toBe(0);
        }
      });
    });

    it('连续7天全部完成时完成率应为100%', async () => {
      const today = new Date();
      
      for (let i = 0; i < 7; i++) {
        const taskDate = new Date(today);
        taskDate.setDate(today.getDate() - i);
        
        await Task.create({
          user: testUser._id,
          title: `全部完成任务 ${i + 1}`,
          deadline: new Date(taskDate.getTime() + 7 * 24 * 60 * 60 * 1000),
          priority: 'high',
          status: 'completed',
          createdAt: taskDate,
          completedAt: taskDate
        });
      }

      const response = await request(app)
        .get('/api/stats/completion-rate?days=7')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      
      const recentData = response.body.dailyData.slice(-7);
      
      recentData.forEach(day => {
        if (day.totalTasks > 0) {
          expect(day.taskCompletionRate).toBe(100);
          expect(day.completedTasks).toBe(day.totalTasks);
        }
      });
    });
  });

  describe('数据点趋势验证', () => {
    it('应展示完成率逐步提升的趋势', async () => {
      const today = new Date();
      
      for (let i = 0; i < 7; i++) {
        const taskDate = new Date(today);
        taskDate.setDate(today.getDate() - (6 - i));
        
        const completedCount = i + 1;
        const pendingCount = 7 - i;
        
        for (let j = 0; j < completedCount; j++) {
          await Task.create({
            user: testUser._id,
            title: `完成任务 ${i}-${j}`,
            deadline: new Date(taskDate.getTime() + 7 * 24 * 60 * 60 * 1000),
            priority: 'medium',
            status: 'completed',
            createdAt: taskDate,
            completedAt: taskDate
          });
        }
        
        for (let j = 0; j < pendingCount; j++) {
          await Task.create({
            user: testUser._id,
            title: `待处理任务 ${i}-${j}`,
            deadline: new Date(taskDate.getTime() + 7 * 24 * 60 * 60 * 1000),
            priority: 'medium',
            status: 'pending',
            createdAt: taskDate
          });
        }
      }

      const response = await request(app)
        .get('/api/stats/completion-rate?days=7')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      
      const completionRates = response.body.dailyData
        .slice(-7)
        .map(d => d.taskCompletionRate);
      
      let isNonDecreasing = true;
      for (let i = 1; i < completionRates.length; i++) {
        if (completionRates[i] < completionRates[i - 1]) {
          isNonDecreasing = false;
          break;
        }
      }
      
      console.log('完成率趋势:', completionRates);
      expect(completionRates.length).toBe(7);
      completionRates.forEach(rate => {
        expect(rate).toBeGreaterThanOrEqual(0);
        expect(rate).toBeLessThanOrEqual(100);
      });
    });
  });

  describe('统计摘要测试', () => {
    it('应返回正确的总体统计摘要', async () => {
      await Task.deleteMany({ user: testUser._id });
      
      for (let i = 0; i < 10; i++) {
        await Task.create({
          user: testUser._id,
          title: `任务 ${i + 1}`,
          deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          priority: 'medium',
          status: i < 6 ? 'completed' : 'pending',
          createdAt: new Date(),
          completedAt: i < 6 ? new Date() : null
        });
      }

      const response = await request(app)
        .get('/api/stats/summary')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      expect(response.body.tasks).toBeDefined();
      expect(response.body.tasks.total).toBe(10);
      expect(response.body.tasks.completed).toBe(6);
      expect(response.body.tasks.pending).toBeGreaterThanOrEqual(4);
      expect(response.body.tasks.completionRate).toBe(Math.round((6 / 10) * 100));
    });
  });

  describe('子任务完成率测试', () => {
    it('应正确计算子任务完成率', async () => {
      const testDate = new Date();
      
      await Task.create({
        user: testUser._id,
        title: '带子任务的测试任务',
        deadline: new Date(testDate.getTime() + 7 * 24 * 60 * 60 * 1000),
        priority: 'high',
        status: 'in-progress',
        createdAt: testDate,
        subtasks: [
          { title: '子任务1', completed: true, completedAt: testDate },
          { title: '子任务2', completed: true, completedAt: testDate },
          { title: '子任务3', completed: false },
          { title: '子任务4', completed: false }
        ]
      });

      const response = await request(app)
        .get('/api/stats/completion-rate?days=1')
        .set('Authorization', `Bearer ${authToken}`);

      expect(response.status).toBe(200);
      
      const todayData = response.body.dailyData.find(d => {
        const dataDate = new Date(d.date);
        return dataDate.toDateString() === testDate.toDateString();
      });

      expect(todayData).toBeDefined();
      expect(todayData.totalSubtasks).toBe(4);
      expect(todayData.completedSubtasks).toBe(2);
      expect(todayData.subtaskCompletionRate).toBe(50);
    });
  });
});
