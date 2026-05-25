const SURVEY_QUESTIONS = [
  { id: 'q1', category: 'hesitant', text: '做决定时，我常常反复考虑各种可能性，难以快速做出选择' },
  { id: 'q2', category: 'hesitant', text: '开始一项任务前，我需要很长时间做准备，总觉得还没准备好' },
  { id: 'q3', category: 'hesitant', text: '面对多个选项时，我容易陷入"分析瘫痪"状态' },
  { id: 'q4', category: 'hesitant', text: '我经常担心做出错误的决定，所以宁愿推迟选择' },
  
  { id: 'q5', category: 'impulsive', text: '我容易被即时满足的事情吸引，忽略重要的长期任务' },
  { id: 'q6', category: 'impulsive', text: '我经常在最后一刻才开始做事，依靠紧迫感来驱动自己' },
  { id: 'q7', category: 'impulsive', text: '我难以抵制娱乐和社交的诱惑，即使知道有任务要完成' },
  { id: 'q8', category: 'impulsive', text: '我喜欢把事情拖到最后，觉得压力下效率更高' },
  
  { id: 'q9', category: 'perfectionist', text: '我担心做得不够完美，所以迟迟不敢开始任务' },
  { id: 'q10', category: 'perfectionist', text: '即使任务已经完成得不错，我还是会反复修改直到满意' },
  { id: 'q11', category: 'perfectionist', text: '我害怕失败或被批评，所以尽量推迟展示自己的工作' },
  { id: 'q12', category: 'perfectionist', text: '我设定的标准很高，常常因为达不到而感到沮丧和拖延' }
];

const INTERVENTION_STRATEGIES = {
  hesitant: {
    title: '犹豫型拖延干预策略',
    description: '针对决策困难、过度分析的特点，采用结构化决策方法帮助你快速行动',
    strategies: [
      {
        name: '5分钟决策法',
        description: '给自己设定5分钟的时间限制，无论结果如何都必须做出选择',
        details: '当面临选择时，设置一个计时器。在5分钟内列出3个最重要的考虑因素，然后凭直觉做出决定。记住：没有完美的决定，只有行动后的调整。'
      },
      {
        name: '最小可行启动',
        description: '不要追求"完美的开始"，而是找到最小的、可以立即执行的第一步',
        details: '把任务拆解到最小单元。例如，写论文不需要整篇构思，只要写下第一句话；整理房间不需要规划全局，只要捡起第一件物品。'
      },
      {
        name: '决策矩阵',
        description: '使用简单的评分系统来量化选项，减少主观判断的困扰',
        details: '列出2-3个最重要的评价标准（如：重要性、紧急性、难易度），给每个选项打分，总分最高者即为选择。不要超过3个标准，避免过度分析。'
      }
    ]
  },
  impulsive: {
    title: '冲动型拖延干预策略',
    description: '针对追求即时满足、时间管理薄弱的特点，采用结构化时间管理和环境控制',
    strategies: [
      {
        name: '番茄工作法',
        description: '使用25分钟专注 + 5分钟休息的时间管理技术，建立节奏感',
        details: '设置25分钟计时器，期间专注于单一任务，不做任何分心的事。时间到后休息5分钟。每4个番茄周期后休息15-30分钟。逐步延长专注时间。'
      },
      {
        name: '环境干扰控制',
        description: '主动减少环境中的诱惑源，创造有利于专注的工作环境',
        details: '工作时将手机调至静音并放在视线外；使用网站屏蔽工具阻止社交媒体访问；清理桌面，只保留当前任务相关物品。'
      },
      {
        name: '诱惑捆绑策略',
        description: '把你喜欢的活动与需要完成的任务绑定在一起',
        details: '例如：只在跑步时听你最喜欢的播客；完成重要任务后才能看一集电视剧；整理文件时可以吃喜欢的零食。'
      }
    ]
  },
  perfectionist: {
    title: '完美型拖延干预策略',
    description: '针对过度追求完美、害怕失败的特点，采用认知重构和渐进式完成方法',
    strategies: [
      {
        name: '80分法则',
        description: '接受"足够好"的标准，将目标从100分调整到80分',
        details: '在开始任务前，明确"80分"的标准是什么。当达到这个标准时，就可以认为任务完成了。记住：过度追求完美会导致永远无法完成，而完成比完美更重要。'
      },
      {
        name: '渐进式迭代',
        description: '采用"先完成，再完善"的策略，分多个版本迭代改进',
        details: '第一版：只求完成，不管质量；第二版：修正明显的错误；第三版：进行优化。这样你始终有一个可交付的成果，避免因追求一步到位而停滞不前。'
      },
      {
        name: '失败正常化',
        description: '重新定义失败，将其视为学习和成长的必要部分',
        details: '每周设定一个"允许失败"的小目标。记录每次"失败"中学到的东西。提醒自己：即使是最成功的人，也经历过无数次失败。失败不是终点，而是反馈。'
      }
    ]
  }
};

function classifyProcrastination(answers) {
  const scores = {
    hesitant: 0,
    impulsive: 0,
    perfectionist: 0
  };

  answers.forEach(answer => {
    const question = SURVEY_QUESTIONS.find(q => q.id === answer.questionId);
    if (question) {
      scores[question.category] += answer.answer;
    }
  });

  const types = Object.keys(scores);
  const maxScore = Math.max(...Object.values(scores));
  const maxTypes = types.filter(type => scores[type] === maxScore);

  let result;
  if (maxTypes.length === 1) {
    result = maxTypes[0];
  } else {
    const tiebreakers = {
      hesitant: 2,
      impulsive: 3,
      perfectionist: 1
    };
    result = maxTypes.reduce((a, b) => tiebreakers[a] > tiebreakers[b] ? a : b);
  }

  return {
    scores,
    result,
    strategy: INTERVENTION_STRATEGIES[result]
  };
}

function getSurveyQuestions() {
  return SURVEY_QUESTIONS;
}

function getInterventionStrategy(type) {
  return INTERVENTION_STRATEGIES[type];
}

module.exports = {
  classifyProcrastination,
  getSurveyQuestions,
  getInterventionStrategy,
  SURVEY_QUESTIONS,
  INTERVENTION_STRATEGIES
};
