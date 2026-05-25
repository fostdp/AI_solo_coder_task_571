import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { assessmentAPI } from '../services/api';

const Strategy = () => {
  const { user } = useAuth();
  const [strategy, setStrategy] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.procrastinationType) {
      loadStrategy(user.procrastinationType);
    } else {
      setLoading(false);
    }
  }, [user]);

  const loadStrategy = async (type) => {
    try {
      const response = await assessmentAPI.getStrategy(type);
      setStrategy(response.data);
    } catch (error) {
      console.error('加载策略失败:', error);
    } finally {
      setLoading(false);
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

  const getTypeIcon = (type) => {
    const icons = {
      hesitant: '🤔',
      impulsive: '⚡',
      perfectionist: '✨'
    };
    return icons[type] || '📋';
  };

  if (loading) {
    return (
      <div style={styles.loading}>
        <div style={styles.loadingCard}>
          <h3>加载中...</h3>
        </div>
      </div>
    );
  }

  if (!user?.procrastinationType) {
    return (
      <div style={styles.container}>
        <div style={styles.noAssessment}>
          <div style={styles.noAssessmentIcon}>🔍</div>
          <h2>还未进行拖延类型评估</h2>
          <p>完成拖延类型评估后，我们将为你定制专属的干预策略</p>
          <button 
            onClick={() => window.location.href = '/assessment'}
            style={styles.assessmentBtn}
          >
            立即开始评估 →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>
            {getTypeIcon(user.procrastinationType)} 专属干预策略
          </h1>
          <p style={styles.subtitle}>
            针对 <strong style={styles.typeHighlight}>
              {getProcrastinationLabel(user.procrastinationType)}
            </strong> 拖延的个性化解决方案
          </p>
        </div>
      </div>

      {strategy && (
        <>
          <div style={styles.introCard}>
            <h2 style={styles.introTitle}>{strategy.title}</h2>
            <p style={styles.introText}>{strategy.description}</p>
          </div>

          <div style={styles.strategiesGrid}>
            {strategy.strategies.map((item, index) => (
              <div key={index} style={styles.strategyCard}>
                <div style={styles.strategyHeader}>
                  <div style={styles.strategyNumber}>{index + 1}</div>
                  <h3 style={styles.strategyName}>{item.name}</h3>
                </div>
                <p style={styles.strategyDescription}>{item.description}</p>
                <div style={styles.strategyDetails}>
                  <p style={styles.detailsTitle}>📝 执行建议：</p>
                  <p style={styles.detailsText}>{item.details}</p>
                </div>
              </div>
            ))}
          </div>

          <div style={styles.tipsCard}>
            <h2 style={styles.tipsTitle}>💡 每日提醒</h2>
            <div style={styles.tipsList}>
              <div style={styles.tipItem}>
                <span style={styles.tipIcon}>🎯</span>
                <span>每天只需要专注于完成一个策略，不必贪多</span>
              </div>
              <div style={styles.tipItem}>
                <span style={styles.tipIcon}>📊</span>
                <span>每周回顾自己的进步，及时调整策略</span>
              </div>
              <div style={styles.tipItem}>
                <span style={styles.tipIcon}>🤝</span>
                <span>找到志同道合的伙伴互相监督鼓励</span>
              </div>
              <div style={styles.tipItem}>
                <span style={styles.tipIcon}>⏰</span>
                <span>设置固定的工作时间，培养习惯</span>
              </div>
            </div>
          </div>

          <div style={styles.motivationCard}>
            <div style={styles.motivationQuote}>
              "战胜拖延的最好方法，就是立即开始去做你一直在拖延的事情。"
            </div>
            <p style={styles.motivationAuthor}>— 拖延心理学</p>
          </div>
        </>
      )}
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '1000px',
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
    marginBottom: '30px'
  },
  title: {
    color: 'white',
    marginBottom: '8px',
    fontSize: '28px'
  },
  subtitle: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: '16px'
  },
  typeHighlight: {
    color: 'white',
    fontSize: '18px'
  },
  noAssessment: {
    background: 'white',
    padding: '60px 40px',
    borderRadius: '16px',
    textAlign: 'center',
    boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
  },
  noAssessmentIcon: {
    fontSize: '80px',
    marginBottom: '24px'
  },
  assessmentBtn: {
    marginTop: '24px',
    padding: '16px 40px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer'
  },
  introCard: {
    background: 'white',
    padding: '32px',
    borderRadius: '16px',
    marginBottom: '24px',
    boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
  },
  introTitle: {
    color: '#333',
    marginBottom: '12px',
    fontSize: '22px'
  },
  introText: {
    color: '#666',
    fontSize: '16px',
    lineHeight: '1.8'
  },
  strategiesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '20px',
    marginBottom: '24px'
  },
  strategyCard: {
    background: 'white',
    padding: '24px',
    borderRadius: '16px',
    boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
  },
  strategyHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '16px'
  },
  strategyNumber: {
    width: '36px',
    height: '36px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    fontSize: '16px'
  },
  strategyName: {
    color: '#333',
    fontSize: '18px',
    margin: 0
  },
  strategyDescription: {
    color: '#666',
    fontSize: '14px',
    lineHeight: '1.7',
    marginBottom: '16px',
    paddingBottom: '16px',
    borderBottom: '1px solid #e0e0e0'
  },
  strategyDetails: {
    background: '#f8f9fa',
    padding: '16px',
    borderRadius: '12px'
  },
  detailsTitle: {
    color: '#555',
    fontSize: '13px',
    fontWeight: '600',
    marginBottom: '8px'
  },
  detailsText: {
    color: '#666',
    fontSize: '13px',
    lineHeight: '1.7',
    margin: 0
  },
  tipsCard: {
    background: 'white',
    padding: '32px',
    borderRadius: '16px',
    marginBottom: '24px',
    boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
  },
  tipsTitle: {
    color: '#333',
    marginBottom: '20px',
    fontSize: '20px'
  },
  tipsList: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '16px'
  },
  tipItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '16px',
    background: '#f8f9fa',
    borderRadius: '12px'
  },
  tipIcon: {
    fontSize: '24px'
  },
  motivationCard: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    padding: '40px',
    borderRadius: '16px',
    textAlign: 'center',
    color: 'white'
  },
  motivationQuote: {
    fontSize: '20px',
    fontStyle: 'italic',
    lineHeight: '1.8',
    marginBottom: '16px'
  },
  motivationAuthor: {
    fontSize: '14px',
    opacity: 0.9
  }
};

export default Strategy;
