const { classifyProcrastination, SURVEY_QUESTIONS } = require('../utils/procrastinationClassifier');

describe('拖延类型分类算法测试', () => {
  
  describe('冲动型分类测试', () => {
    it('应将冲动型高分答案正确分类为冲动型', () => {
      const impulsiveAnswers = SURVEY_QUESTIONS.map(q => {
        if (q.category === 'impulsive') {
          return { questionId: q.id, answer: 5 };
        } else {
          return { questionId: q.id, answer: 1 };
        }
      });

      const result = classifyProcrastination(impulsiveAnswers);
      
      expect(result.scores.impulsive).toBe(20);
      expect(result.scores.hesitant).toBe(4);
      expect(result.scores.perfectionist).toBe(4);
      expect(result.result).toBe('impulsive');
      expect(result.strategy.title).toBe('冲动型拖延干预策略');
    });

    it('冲动型略高于其他类型时应正确分类为冲动型', () => {
      const answers = SURVEY_QUESTIONS.map(q => {
        if (q.category === 'impulsive') {
          return { questionId: q.id, answer: 4 };
        } else if (q.category === 'hesitant') {
          return { questionId: q.id, answer: 3 };
        } else {
          return { questionId: q.id, answer: 3 };
        }
      });

      const result = classifyProcrastination(answers);
      
      expect(result.result).toBe('impulsive');
    });
  });

  describe('犹豫型分类测试', () => {
    it('应将犹豫型高分答案正确分类为犹豫型', () => {
      const hesitantAnswers = SURVEY_QUESTIONS.map(q => {
        if (q.category === 'hesitant') {
          return { questionId: q.id, answer: 5 };
        } else {
          return { questionId: q.id, answer: 1 };
        }
      });

      const result = classifyProcrastination(hesitantAnswers);
      
      expect(result.scores.hesitant).toBe(20);
      expect(result.result).toBe('hesitant');
      expect(result.strategy.title).toBe('犹豫型拖延干预策略');
    });
  });

  describe('完美型分类测试', () => {
    it('应将完美型高分答案正确分类为完美型', () => {
      const perfectionistAnswers = SURVEY_QUESTIONS.map(q => {
        if (q.category === 'perfectionist') {
          return { questionId: q.id, answer: 5 };
        } else {
          return { questionId: q.id, answer: 1 };
        }
      });

      const result = classifyProcrastination(perfectionistAnswers);
      
      expect(result.scores.perfectionist).toBe(20);
      expect(result.result).toBe('perfectionist');
      expect(result.strategy.title).toBe('完美型拖延干预策略');
    });
  });

  describe('平局处理测试', () => {
    it('当三种类型分数相同时应优先分类为冲动型', () => {
      const equalAnswers = SURVEY_QUESTIONS.map(q => ({
        questionId: q.id,
        answer: 3
      }));

      const result = classifyProcrastination(equalAnswers);
      
      expect(result.scores.hesitant).toBe(12);
      expect(result.scores.impulsive).toBe(12);
      expect(result.scores.perfectionist).toBe(12);
      expect(result.result).toBe('impulsive');
    });
  });

  describe('边界条件测试', () => {
    it('全选1分应分类为冲动型（平局处理）', () => {
      const allOneAnswers = SURVEY_QUESTIONS.map(q => ({
        questionId: q.id,
        answer: 1
      }));

      const result = classifyProcrastination(allOneAnswers);
      
      expect(result.scores.hesitant).toBe(4);
      expect(result.scores.impulsive).toBe(4);
      expect(result.scores.perfectionist).toBe(4);
      expect(result.result).toBe('impulsive');
    });

    it('全选5分应分类为冲动型（平局处理）', () => {
      const allFiveAnswers = SURVEY_QUESTIONS.map(q => ({
        questionId: q.id,
        answer: 5
      }));

      const result = classifyProcrastination(allFiveAnswers);
      
      expect(result.scores.hesitant).toBe(20);
      expect(result.scores.impulsive).toBe(20);
      expect(result.scores.perfectionist).toBe(20);
      expect(result.result).toBe('impulsive');
    });
  });
});
