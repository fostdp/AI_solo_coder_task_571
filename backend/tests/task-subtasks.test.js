const mongoose = require('mongoose');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Task = require('../models/Task');

const MAX_SUBTASKS = 20;
const TEST_SUBTASK_LIMIT = 10;

let app;
let testUser;
let authToken;

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  app = require('../server');
  
  testUser = await User.create({
    username: 'testuser',
    email: 'test@example.com',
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

describe('任务拆解功能 - 子任务数量限制测试', () => {
  
  beforeEach(async () => {
    await Task.deleteMany({ user: testUser._id });
  });

  describe('创建任务时的子任务限制', () => {
    it('应成功创建带有10个子任务的任务', async () => {
      const subtasks = Array.from({ length: 10 }, (_, i) => ({
        title: `子任务 ${i + 1}`
      }));

      const response = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: '测试任务 - 10个子任务',
          description: '任务描述',
          deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          priority: 'medium',
          subtasks
        });

      expect(response.status).toBe(201);
      expect(response.body.subtasks.length).toBe(10);
    });

    it('应拒绝创建超过20个子任务的任务', async () => {
      const subtasks = Array.from({ length: 25 }, (_, i) => ({
        title: `子任务 ${i + 1}`
      }));

      const response = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: '测试任务 - 25个子任务',
          description: '任务描述',
          deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          priority: 'medium',
          subtasks
        });

      expect(response.status).toBe(400);
      expect(response.body.message).toContain('子任务数量不能超过');
    });

    it('应拒绝子任务标题为空的请求', async () => {
      const subtasks = [
        { title: '有效子任务' },
        { title: '' },
        { title: '另一个子任务' }
      ];

      const response = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: '测试任务',
          deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          priority: 'medium',
          subtasks
        });

      expect(response.status).toBe(400);
      expect(response.body.message).toContain('不能为空');
    });

    it('应拒绝子任务标题超过100字符的请求', async () => {
      const longTitle = 'A'.repeat(101);
      const subtasks = [
        { title: longTitle }
      ];

      const response = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: '测试任务',
          deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          priority: 'medium',
          subtasks
        });

      expect(response.status).toBe(400);
      expect(response.body.message).toContain('长度不能超过');
    });

    it('断言最大子任务数不超过10的边界测试', async () => {
      const subtasks = Array.from({ length: TEST_SUBTASK_LIMIT }, (_, i) => ({
        title: `子任务 ${i + 1}`
      }));

      const response = await request(app)
        .post('/api/tasks')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: '边界测试任务',
          deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          priority: 'high',
          subtasks
        });

      expect(response.status).toBe(201);
      expect(response.body.subtasks.length).toBe(TEST_SUBTASK_LIMIT);
      expect(response.body.subtasks.length).toBeLessThanOrEqual(MAX_SUBTASKS);
    });
  });

  describe('更新任务时的子任务限制', () => {
    it('更新时添加超过限制的子任务应被拒绝', async () => {
      const task = await Task.create({
        user: testUser._id,
        title: '初始任务',
        deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        priority: 'medium',
        subtasks: [{ title: '子任务1' }]
      });

      const tooManySubtasks = Array.from({ length: 25 }, (_, i) => ({
        title: `更新后的子任务 ${i + 1}`
      }));

      const response = await request(app)
        .put(`/api/tasks/${task._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          subtasks: tooManySubtasks
        });

      expect(response.status).toBe(400);
      expect(response.body.message).toContain('子任务数量不能超过');
    });

    it('更新时添加10个子任务应成功', async () => {
      const task = await Task.create({
        user: testUser._id,
        title: '初始任务',
        deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        priority: 'medium',
        subtasks: []
      });

      const tenSubtasks = Array.from({ length: 10 }, (_, i) => ({
        title: `更新后的子任务 ${i + 1}`
      }));

      const response = await request(app)
        .put(`/api/tasks/${task._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          subtasks: tenSubtasks
        });

      expect(response.status).toBe(200);
      expect(response.body.subtasks.length).toBe(10);
      expect(response.body.subtasks.length).toBeLessThanOrEqual(MAX_SUBTASKS);
    });
  });

  describe('数据模型验证测试', () => {
    it('Mongoose模型应拒绝超过20个子任务的创建', async () => {
      const subtasks = Array.from({ length: 25 }, (_, i) => ({
        title: `子任务 ${i + 1}`
      }));

      try {
        await Task.create({
          user: testUser._id,
          title: '模型验证测试任务',
          deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          priority: 'medium',
          subtasks
        });
        fail('应抛出验证错误');
      } catch (error) {
        expect(error.name).toBe('ValidationError');
        expect(error.message).toContain('子任务数量不能超过');
      }
    });

    it('创建无子任务的任务应成功', async () => {
      const task = await Task.create({
        user: testUser._id,
        title: '无子任务测试',
        deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        priority: 'medium'
      });

      expect(task.subtasks.length).toBe(0);
    });
  });
});
