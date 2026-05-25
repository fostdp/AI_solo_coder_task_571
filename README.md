# 🎯 拖延行为干预系统

> 基于心理学研究的个性化拖延干预应用，帮助用户克服拖延习惯，提升工作效率。

## ✨ 功能特性

### 🧠 三种拖延干预策略

| 策略类型 | 适用人群 | 核心方法 |
|---------|---------|---------|
| 🤔 **犹豫型** | 决策困难、过度分析、完美主义 | 5分钟决策法、立即行动原则 |
| ⚡ **冲动型** | 注意力分散、追求即时满足 | 番茄工作法、专注训练 |
| ✨ **完美型** | 害怕失败、标准过高 | 80分法则、渐进式迭代 |

### 🔔 智能提醒系统

- **定时推送通知** - 基于策略的定时提醒（Web Push）
- **晨间激励** - 每天 08:00 发送今日目标提醒
- **下午专注** - 每天 14:00 推送专注时段提醒
- **晚间复盘** - 每天 20:00 回顾当日成就
- **拖延检测** - 9:00-21:00 每30分钟智能提醒

### 📊 任务智能拆解

- 基于策略类型自动拆解复杂任务
- 限制子任务数量避免信息过载
- 提供预估时间和优先级建议
- 渐进式任务分解，降低行动门槛

### 🛡️ 定时器安全切换

- ✅ 策略切换时自动清理旧定时器
- ✅ 防止重复提醒和内存泄漏
- ✅ 组件卸载时自动资源回收

## 🧪 拖延心理学理论基础

### 1. 拖延的本质

拖延不是时间管理问题，而是**情绪调节问题**。研究表明：

> 人们拖延是为了逃避由任务引发的负面情绪（焦虑、无聊、自我怀疑等）

**核心机制**：
- 🧠 **杏仁核** - 触发负面情绪反应
- 🧠 **前额叶皮层** - 负责理性决策和自我控制
- ⚖️ **情绪 vs 理性** - 当情绪占上风时，拖延就发生了

### 2. 三种拖延类型的心理学依据

#### 🤔 犹豫型拖延（决策回避）

**心理学特征**：
- 决策瘫痪（Analysis Paralysis）
- 损失厌恶（Loss Aversion）
- 害怕做出"错误"选择

**干预原理**：
- 应用**满意决策**（Satisficing）代替**最优决策**（Maximizing）
- 5分钟决策法利用**承诺升级**原理
- 降低决策门槛，减少认知负荷

#### ⚡ 冲动型拖延（注意力缺陷）

**心理学特征**：
- 延迟折扣（Delay Discounting）- 未来奖励价值被严重低估
- 工作记忆容量有限
- 寻求即时感官刺激

**干预原理**：
- 番茄工作法基于**时间boxing**原理
- 25分钟专注符合**注意力持续时间**规律
- 定期休息利用**注意力恢复理论**（ART）

#### ✨ 完美型拖延（自我设障）

**心理学特征**：
- 固定型思维（Fixed Mindset）
- 自我价值依赖于表现
- 害怕暴露"能力不足"

**干预原理**：
- 80分法则培养**成长型思维**（Growth Mindset）
- 渐进式迭代利用**小成功累积效应**
- 降低标准反而提升长期表现

### 3. 干预策略的心理学支撑

#### 🔔 提醒机制

- **执行意图**（Implementation Intention）- "当X发生时，我会做Y"
- **环境触发**（Environmental Trigger）- 提醒作为行动线索
- **承诺装置**（Commitment Device）- 增加拖延的成本

#### 📋 任务拆解

- **蔡格尼克效应**（Zeigarnik Effect）- 人们对未完成任务记忆更深刻
- **小赢理论**（Small Wins）- 连续小成功提升自我效能感
- **锚定效应**（Anchoring）- 第一个子任务设定行动基准

#### 👥 社会支持

- **社会惰化**（Social Loafing）的反向应用
- ** accountability** 机制提升坚持度
- 同伴压力的建设性利用

## 🚀 快速开始

### 环境要求

- Node.js >= 16
- MongoDB >= 5
- Docker & Docker Compose（可选）

### 本地开发

#### 1. 克隆项目

```bash
git clone <repository-url>
cd procrastination-intervention-system
```

#### 2. 生成VAPID密钥

```bash
cd backend
npm install
npm run generate-vapid
```

#### 3. 配置环境变量

```bash
# 后端配置
cd backend
cp .env.example .env
# 编辑 .env 文件，填入VAPID密钥和JWT密钥

# 前端配置
cd ../frontend
# 如需要，修改API地址
```

#### 4. 启动后端服务

```bash
cd backend
npm install
npm run dev
```

#### 5. 启动前端服务

```bash
cd frontend
npm install
npm start
```

### 🐳 Docker 部署

#### 1. 配置环境变量

```bash
cp .env.example .env
# 编辑 .env 文件
```

#### 2. 启动所有服务

```bash
docker-compose up -d
```

#### 3. 查看服务状态

```bash
docker-compose ps
```

#### 4. 查看日志

```bash
# 所有服务日志
docker-compose logs -f

# 查看特定服务日志
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f mongodb
```

#### 5. 停止服务

```bash
docker-compose down

# 保留数据卷
docker-compose down -v
```

## 📁 项目结构

```
procrastination-intervention-system/
├── backend/
│   ├── strategies/          # 策略模式实现
│   │   ├── BaseStrategy.js      # 基础策略类
│   │   ├── HesitantStrategy.js  # 犹豫型策略
│   │   ├── ImpulsiveStrategy.js # 冲动型策略
│   │   ├── PerfectionistStrategy.js # 完美型策略
│   │   ├── StrategyFactory.js   # 策略工厂
│   │   └── StrategyManager.js   # 策略管理器
│   ├── services/            # 业务服务
│   │   ├── webPushService.js    # Web Push服务
│   │   └── schedulerService.js  # 定时任务调度器
│   ├── routes/              # API路由
│   │   ├── pushRoutes.js        # 推送通知路由
│   │   └── ...
│   ├── models/              # 数据模型
│   │   ├── PushSubscription.js  # 推送订阅模型
│   │   └── ...
│   ├── tests/               # 测试文件
│   ├── server.js            # 入口文件
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/dashboard/ # 仪表盘组件
│   │   ├── contexts/       # React Context
│   │   ├── hooks/          # 自定义Hooks
│   │   └── App.jsx
│   ├── public/
│   │   └── service-worker.js    # Service Worker
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── docker-compose.yml
├── .env.example
└── README.md
```

## 🔧 核心技术实现

### 后端技术栈

- **Express.js** - Web框架
- **MongoDB + Mongoose** - 数据库
- **node-cron** - 定时任务调度
- **web-push** - Web Push通知
- **JWT** - 用户认证
- **ESLint** - 代码规范

### 前端技术栈

- **React** - UI框架
- **Service Worker** - 推送通知接收
- **Web Push API** - 浏览器通知

### 架构设计模式

1. **策略模式**（Strategy Pattern）- 不同拖延类型的干预策略
2. **工厂模式**（Factory Pattern）- 策略实例创建
3. **单例模式**（Singleton Pattern）- 策略管理器
4. **观察者模式**（Observer Pattern）- 提醒通知机制

## 🧪 测试

```bash
cd backend

# 运行所有测试
npm test

# 运行特定测试
npm test -- strategyTimerCleanup.test.js

# 监听模式
npm run test:watch
```

## 📊 API 文档

### 策略相关

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/strategy/activate | 激活干预策略 |
| POST | /api/strategy/deactivate | 停用干预策略 |
| GET | /api/strategy/status | 获取策略状态 |
| POST | /api/strategy/task-breakdown | 执行任务智能拆解 |

### 推送通知相关

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | /api/push/vapid-public-key | 获取VAPID公钥 |
| POST | /api/push/subscribe | 订阅推送通知 |
| POST | /api/push/unsubscribe | 取消推送订阅 |
| GET | /api/push/subscriptions | 获取订阅列表 |
| POST | /api/push/test-notification | 发送测试通知 |

## 🔐 Web Push 配置说明

### 什么是VAPID？

VAPID（Voluntary Application Server Identification）是Web Push协议的身份验证机制，用于：
- 标识推送发送者
- 建立推送发送者和接收者的信任关系
- 允许推送服务商联系发送者

### 生成VAPID密钥

```bash
cd backend
npm run generate-vapid
```

输出示例：
```
Public Key:
BLHxP...xZ0s

Private Key:
m9xK...QrTs
```

将公钥和私钥分别填入 `.env` 文件的：
- `VAPID_PUBLIC_KEY`
- `VAPID_PRIVATE_KEY`

### 浏览器支持

| 浏览器 | 版本要求 |
|--------|---------|
| Chrome | >= 50 |
| Firefox | >= 44 |
| Edge | >= 17 |
| Safari | >= 16.4 |

⚠️ **注意**：Web Push 需要 HTTPS 环境（localhost 除外）

## 📈 性能优化

### 后端优化

- ✅ 定时器集中管理，防止内存泄漏
- ✅ 数据库索引优化
- ✅ 健康检查机制
- ✅ 优雅关闭处理

### 前端优化

- ✅ 组件懒加载
- ✅ Service Worker 缓存
- ✅ Gzip 压缩
- ✅ 静态资源长缓存

## 🔍 常见问题

### Q: 为什么收不到推送通知？

A: 请检查：
1. 浏览器是否支持 Web Push
2. 是否已授予通知权限
3. VAPID 密钥配置是否正确
4. 是否在 HTTPS 环境下（localhost 除外）
5. Service Worker 是否注册成功

### Q: 策略切换后还有旧策略的提醒？

A: 系统已实现定时器自动清理机制：
- StrategyManager 在激活新策略前会自动停用旧策略
- BaseStrategy.deactivate() 会清除该策略的所有定时器
- 如仍有问题，请检查是否有遗漏的异步操作

### Q: 如何自定义提醒时间？

A: 可以通过以下方式：
1. 修改 `schedulerService.js` 中的 cron 表达式
2. 调用 `/api/push/scheduler/custom` API 创建自定义提醒
3. 前端可扩展自定义提醒配置面板

## 🤝 贡献指南

1. Fork 本项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

请确保提交前通过：
- ESLint 代码检查
- 所有单元测试
- 相关文档更新

## 📚 参考资料

### 拖延心理学研究

1. Piers Steel - *The Procrastination Equation* (2011)
2. Timothy A. Pychyl - *Solving the Procrastination Puzzle* (2013)
3. Jane B. Burka & Lenora M. Yuen - *Procrastination: Why You Do It* (1983)

### 行为经济学

1. Daniel Kahneman - *Thinking, Fast and Slow* (2011)
2. Richard H. Thaler - *Nudge* (2008)
3. Dan Ariely - *Predictably Irrational* (2008)

### 技术实现

1. Web Push API 规范 - [RFC 8030](https://tools.ietf.org/html/rfc8030)
2. Service Worker 文档 - [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)
3. Cron 表达式指南 - [crontab.guru](https://crontab.guru/)

## 📄 许可证

本项目采用 MIT 许可证 - 详见 [LICENSE](LICENSE) 文件

## 💡 致谢

感谢所有拖延心理学研究者的工作，以及开源社区的贡献。

---

> **记住**：克服拖延不是一蹴而就的，这是一个渐进的过程。每天进步一点点，坚持就是胜利！ 💪
