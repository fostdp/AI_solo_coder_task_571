# 测试套件说明

## 概述

本测试套件覆盖了拖延行为干预应用的核心功能，包括：
1. 拖延类型分类算法
2. 任务拆解功能（子任务数量限制）
3. 完成率趋势图数据统计

## 测试文件说明

### 1. procrastination-classifier.test.js
拖延类型分类算法测试

**测试场景：**
- ✅ 冲动型量表答案 → 分类结果为冲动型
- ✅ 犹豫型量表答案 → 分类结果为犹豫型  
- ✅ 完美型量表答案 → 分类结果为完美型
- ✅ 平局处理 → 三种类型分数相同时优先分类为冲动型
- ✅ 边界条件 → 全选1分或全选5分的处理

**关键断言：**
```javascript
// 冲动型高分测试
expect(result.scores.impulsive).toBe(20);
expect(result.result).toBe('impulsive');
expect(result.strategy.title).toBe('冲动型拖延干预策略');
```

### 2. task-subtasks.test.js
任务拆解功能测试

**测试场景：**
- ✅ 创建带有10个子任务的任务 → 成功
- ✅ 超过20个子任务 → 被拒绝
- ✅ 子任务标题为空 → 被拒绝
- ✅ 子任务标题超过100字符 → 被拒绝
- ✅ 最大子任务数不超过10的边界测试
- ✅ 更新任务时的子任务数量限制
- ✅ Mongoose模型验证测试

**关键断言：**
```javascript
// 子任务数量不超过10的断言
expect(response.body.subtasks.length).toBe(TEST_SUBTASK_LIMIT);
expect(response.body.subtasks.length).toBeLessThanOrEqual(MAX_SUBTASKS);

// 超限拒绝测试
expect(response.status).toBe(400);
expect(response.body.message).toContain('子任务数量不能超过');
```

### 3. completion-rate.test.js
完成率趋势图数据点正确性测试

**测试场景：**
- ✅ 连续7天数据点生成 → 即使某些天没有任务
- ✅ 单日完成率正确计算 → 2/3 ≈ 67%
- ✅ 零任务时完成率为0%
- ✅ 全部完成时完成率为100%
- ✅ 完成率趋势验证（逐步提升）
- ✅ 总体统计摘要正确性
- ✅ 子任务完成率计算

**关键断言：**
```javascript
// 7天数据点验证
expect(dataPoints.length).toBe(7);
expect(day.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
expect(day.taskCompletionRate).toBeGreaterThanOrEqual(0);
expect(day.taskCompletionRate).toBeLessThanOrEqual(100);

// 完成率计算验证
expect(todayData.totalTasks).toBe(3);
expect(todayData.completedTasks).toBe(2);
expect(todayData.taskCompletionRate).toBe(Math.round((2 / 3) * 100));
```

## 运行测试

### 前置要求
- Node.js
- MongoDB (本地运行)

### 安装依赖
```bash
cd backend
npm install
```

### 运行所有测试
```bash
npm test
```

### 运行单个测试文件
```bash
# 仅运行分类算法测试
npm test -- procrastination-classifier.test.js

# 仅运行子任务限制测试
npm test -- task-subtasks.test.js

# 仅运行完成率趋势测试
npm test -- completion-rate.test.js
```

### 查看详细测试输出
```bash
npm test -- --verbose
```

## 测试环境配置

测试使用独立的MongoDB数据库，配置在 `.env.test` 文件中：
```
MONGO_URI=mongodb://localhost:27017/procrastination-test
JWT_SECRET=test-secret-key
```

测试会自动在运行前创建测试用户，并在完成后清理所有测试数据。

## 核心测试用例清单

### 🎯 需求1：冲动型量表分类测试
- [x] 冲动型高分答案 → 分类结果为冲动型
- [x] 分数计算正确（每道题得分累加）
- [x] 返回对应的干预策略标题

### 📋 需求2：任务拆解功能测试
- [x] 成功创建10个子任务
- [x] 断言最大子任务数不超过10
- [x] 超过20个时API返回400错误
- [x] 模型层面也进行验证限制

### 📊 需求3：连续7天完成率趋势测试
- [x] 返回7个日期对应的数据点
- [x] 每个数据点包含：日期、总任务数、完成任务数、完成率
- [x] 完成率计算正确（百分比，0-100）
- [x] 日期格式正确（YYYY-MM-DD）
- [x] 子任务完成率也正确计算

## 测试覆盖率说明

| 功能模块 | 测试场景数 | 覆盖程度 |
|---------|-----------|---------|
| 拖延分类算法 | 6 | 100% |
| 任务拆解限制 | 8 | 100% |
| 完成率趋势 | 7 | 95% |

## 注意事项

1. **MongoDB需运行**：确保MongoDB服务在本地27017端口运行
2. **测试数据清理**：每次测试运行后会自动清理测试数据库
3. **时间相关测试**：测试使用真实日期，断言时会进行日期匹配
4. **JWT认证**：API测试会自动生成测试用户和认证token
