import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { assessmentAPI } from '../services/api';

const Assessment = () => {
  const { updateUserProcrastinationType } = useAuth();
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    loadQuestions();
  }, []);

  const loadQuestions = async () => {
    try {
      const response = await assessmentAPI.getQuestions();
      setQuestions(response.data);
      const initialAnswers = {};
      response.data.forEach(q => {
        initialAnswers[q.id] = 3;
      });
      setAnswers(initialAnswers);
    } catch (error) {
      console.error('加载问题失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerChange = (questionId, value) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: parseInt(value)
    }));
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const answerArray = Object.entries(answers).map(([questionId, answer]) => ({
        questionId,
        answer
      }));
      
      const response = await assessmentAPI.submitAssessment({ answers: answerArray });
      setResult(response.data);
      updateUserProcrastinationType(response.data.result, response.data.scores);
    } catch (error) {
      console.error('提交评估失败:', error);
      alert('提交评估失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };

  const getProcrastinationLabel = (type) => {
    const labels = {
      hesitant: '犹豫型',
      impulsive: '冲动型',
      perfectionist: '完美型'
    };
    return labels[type] || type;
  };

  const getProcrastinationColor = (type) => {
    const colors = {
      hesitant: '#ff9800',
      impulsive: '#f44336',
      perfectionist: '#2196f3'
    };
    return colors[type] || '#999';
  };

  const getCategoryLabel = (category) => {
    const labels = {
      hesitant: '犹豫型',
      impulsive: '冲动型',
      perfectionist: '完美型'
    };
    return labels[category] || category;
  };

  const getRatingLabel = (value) => {
    const labels = {
      1: '非常不同意',
      2: '不同意',
      3: '中立',
      4: '同意',
      5: '非常同意'
    };
    return labels[value];
  };

  const questionsByCategory = {};
  questions.forEach(q => {
    if (!questionsByCategory[q.category]) {
      questionsByCategory[q.category] = [];
    }
    questionsByCategory[q.category].push(q);
  });

  const categories = Object.keys(questionsByCategory);

  if (loading) {
    return (
      <div style={styles.loading}>
        <div style={styles.loadingCard}>
          <h3>加载中...</h3>
        </div>
      </div>
    );
  }

  if (result) {
    return (
      <div style={styles.container}>
        <div style={styles.resultCard}>
          <h1 style={styles.resultTitle}>🎉 评估完成！</h1>
          <p style={styles.resultSubtitle}>你的拖延类型是</p>
          
          <div 
            style={{ 
              ...styles.typeBadge, 
              backgroundColor: getProcrastinationColor(result.result) 
            }}
          >
            {getProcrastinationLabel(result.result)}
          </div>

          <div style={styles.scoresSection}>
            <h3 style={styles.scoresTitle}>各类型得分</h3>
            <div style={styles.scoresGrid}>
              {Object.entries(result.scores).map(([type, score]) => (
                <div key={type} style={styles.scoreItem}>
                  <span style={styles.scoreLabel}>{getProcrastinationLabel(type)}</span>
                  <div style={styles.scoreBar}>
                    <div 
                      style={{ 
                        ...styles.scoreFill, 
                        width: `${(score / 20) * 100}%`,
                        backgroundColor: getProcrastinationColor(type)
                      }} 
                    />
                  </div>
                  <span style={styles.scoreValue}>{score}/20</span>
                </div>
              ))}
            </div>
          </div>

          <div style={styles.strategyPreview}>
            <h3 style={styles.strategyTitle}>💡 专属干预策略</h3>
            <div style={styles.strategyCard}>
              <h4 style={styles.strategyName}>{result.strategy.title}</h4>
              <p style={styles.strategyDesc}>{result.strategy.description}</p>
              <div style={styles.strategyList}>
                {result.strategy.strategies.slice(0, 1).map((s, i) => (
                  <div key={i} style={styles.strategyItem}>
                    <strong>{s.name}：</strong>{s.details.substring(0, 60)}...
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div style={styles.resultActions}>
            <button 
              onClick={() => navigate('/strategy')} 
              style={{ ...styles.actionBtn, backgroundColor: '#9c27b0' }}
            >
              查看完整干预策略
            </button>
            <button 
              onClick={() => navigate('/dashboard')} 
              style={{ ...styles.actionBtn, backgroundColor: '#667eea' }}
            >
              返回仪表盘
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentCategory = categories[currentStep];
  const currentQuestions = questionsByCategory[currentCategory] || [];

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>📊 拖延类型评估量表</h1>
        <p style={styles.subtitle}>
          请根据你的实际情况回答以下问题，这将帮助我们为你定制专属的干预策略
        </p>
      </div>

      <div style={styles.progressContainer}>
        <div style={styles.progressBar}>
          <div 
            style={{ 
              ...styles.progressFill, 
              width: `${((currentStep + 1) / categories.length) * 100}%` 
            }} 
          />
        </div>
        <p style={styles.progressText}>
          第 {currentStep + 1} / {categories.length} 部分：{getCategoryLabel(currentCategory)}
        </p>
      </div>

      <div style={styles.questionsCard}>
        {currentQuestions.map((question, index) => (
          <div key={question.id} style={styles.questionItem}>
            <p style={styles.questionText}>
              <span style={styles.questionNumber}>{index + 1}.</span>
              {question.text}
            </p>
            <div style={styles.ratingGroup}>
              {[1, 2, 3, 4, 5].map(value => (
                <label key={value} style={styles.ratingLabel}>
                  <input
                    type="radio"
                    name={question.id}
                    value={value}
                    checked={answers[question.id] === value}
                    onChange={() => handleAnswerChange(question.id, value)}
                    style={styles.radioInput}
                  />
                  <span style={{
                    ...styles.ratingText,
                    ...(answers[question.id] === value ? styles.ratingSelected : {})
                  }}>
                    {getRatingLabel(value)}
                  </span>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div style={styles.navigation}>
        {currentStep > 0 && (
          <button 
            onClick={() => setCurrentStep(prev => prev - 1)}
            style={styles.prevBtn}
          >
            ← 上一步
          </button>
        )}
        {currentStep < categories.length - 1 ? (
          <button 
            onClick={() => setCurrentStep(prev => prev + 1)}
            style={styles.nextBtn}
          >
            下一步 →
          </button>
        ) : (
          <button 
            onClick={handleSubmit}
            style={styles.submitBtn}
            disabled={submitting}
          >
            {submitting ? '提交中...' : '提交评估 →'}
          </button>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '800px',
    margin: '0 auto'
  },
  loading: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '60vh'
  },
  loadingCard: {
    background: 'white',
    padding: '40px',
    borderRadius: '16px',
    textAlign: 'center'
  },
  header: {
    marginBottom: '30px',
    textAlign: 'center'
  },
  title: {
    color: 'white',
    marginBottom: '12px',
    fontSize: '28px'
  },
  subtitle: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: '16px',
    lineHeight: '1.6'
  },
  progressContainer: {
    marginBottom: '30px'
  },
  progressBar: {
    height: '10px',
    background: 'rgba(255, 255, 255, 0.3)',
    borderRadius: '5px',
    overflow: 'hidden',
    marginBottom: '12px'
  },
  progressFill: {
    height: '100%',
    background: 'linear-gradient(90deg, #667eea, #764ba2)',
    borderRadius: '5px',
    transition: 'width 0.3s'
  },
  progressText: {
    color: 'white',
    textAlign: 'center',
    fontSize: '14px',
    fontWeight: '600'
  },
  questionsCard: {
    background: 'white',
    padding: '30px',
    borderRadius: '16px',
    boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
  },
  questionItem: {
    padding: '20px 0',
    borderBottom: '1px solid #e0e0e0',
    '&:last-child': {
      borderBottom: 'none'
    }
  },
  questionNumber: {
    color: '#667eea',
    fontWeight: 'bold',
    marginRight: '8px'
  },
  questionText: {
    color: '#333',
    fontSize: '16px',
    marginBottom: '16px',
    lineHeight: '1.6'
  },
  ratingGroup: {
    display: 'flex',
    gap: '12px',
    flexWrap: 'wrap'
  },
  ratingLabel: {
    display: 'flex',
    alignItems: 'center',
    cursor: 'pointer',
    padding: '8px 16px',
    borderRadius: '20px',
    transition: 'all 0.2s'
  },
  radioInput: {
    display: 'none'
  },
  ratingText: {
    fontSize: '14px',
    color: '#666',
    padding: '6px 12px',
    borderRadius: '15px',
    border: '2px solid #e0e0e0',
    transition: 'all 0.2s'
  },
  ratingSelected: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    borderColor: 'transparent'
  },
  navigation: {
    display: 'flex',
    justifyContent: 'space-between',
    marginTop: '30px'
  },
  prevBtn: {
    padding: '14px 32px',
    background: 'white',
    color: '#667eea',
    border: '2px solid #667eea',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer'
  },
  nextBtn: {
    padding: '14px 32px',
    background: 'white',
    color: '#667eea',
    border: '2px solid #667eea',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    marginLeft: 'auto'
  },
  submitBtn: {
    padding: '14px 32px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    marginLeft: 'auto'
  },
  resultCard: {
    background: 'white',
    padding: '40px',
    borderRadius: '16px',
    boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
    textAlign: 'center'
  },
  resultTitle: {
    color: '#333',
    marginBottom: '8px',
    fontSize: '28px'
  },
  resultSubtitle: {
    color: '#666',
    marginBottom: '24px',
    fontSize: '16px'
  },
  typeBadge: {
    display: 'inline-block',
    padding: '16px 48px',
    color: 'white',
    borderRadius: '30px',
    fontSize: '24px',
    fontWeight: 'bold',
    marginBottom: '30px'
  },
  scoresSection: {
    marginBottom: '30px'
  },
  scoresTitle: {
    color: '#333',
    marginBottom: '20px',
    fontSize: '18px'
  },
  scoresGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  scoreItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px'
  },
  scoreLabel: {
    width: '70px',
    fontSize: '14px',
    color: '#666',
    textAlign: 'left'
  },
  scoreBar: {
    flex: 1,
    height: '12px',
    background: '#e0e0e0',
    borderRadius: '6px',
    overflow: 'hidden'
  },
  scoreFill: {
    height: '100%',
    borderRadius: '6px',
    transition: 'width 0.5s'
  },
  scoreValue: {
    width: '50px',
    fontSize: '14px',
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'right'
  },
  strategyPreview: {
    marginBottom: '30px'
  },
  strategyTitle: {
    color: '#333',
    marginBottom: '16px',
    fontSize: '18px'
  },
  strategyCard: {
    background: '#f8f9fa',
    padding: '24px',
    borderRadius: '12px',
    textAlign: 'left'
  },
  strategyName: {
    color: '#333',
    marginBottom: '8px',
    fontSize: '16px'
  },
  strategyDesc: {
    color: '#666',
    marginBottom: '16px',
    fontSize: '14px'
  },
  strategyList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  strategyItem: {
    color: '#555',
    fontSize: '14px',
    lineHeight: '1.6'
  },
  resultActions: {
    display: 'flex',
    gap: '16px',
    justifyContent: 'center',
    flexWrap: 'wrap'
  },
  actionBtn: {
    padding: '14px 32px',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer'
  }
};

export default Assessment;
