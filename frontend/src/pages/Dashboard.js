import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { statsAPI } from '../services/api';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSummary();
  }, []);

  const loadSummary = async () => {
    try {
      const response = await statsAPI.getSummary();
      setSummary(response.data);
    } catch (error) {
      console.error('加载统计数据失败:', error);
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
    return labels[type] || '未评估';
  };

  const getProcrastinationColor = (type) => {
    const colors = {
      hesitant: '#ff9800',
      impulsive: '#f44336',
      perfectionist: '#2196f3'
    };
    return colors[type] || '#999';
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

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.title}>👋 欢迎回来，{user?.username}！</h1>
        <p style={styles.subtitle}>今天也是战胜拖延的一天！</p>
      </div>

      <div style={styles.grid}>
        <div style={styles.card}>
          <h3 style={styles.cardTitle}>📊 任务概览</h3>
          <div style={styles.statsGrid}>
            <div style={styles.statItem}>
              <span style={styles.statNumber}>{summary?.tasks?.total || 0}</span>
              <span style={styles.statLabel}>总任务</span>
            </div>
            <div style={styles.statItem}>
              <span style={{ ...styles.statNumber, color: '#4caf50' }}>{summary?.tasks?.completed || 0}</span>
              <span style={styles.statLabel}>已完成</span>
            </div>
            <div style={styles.statItem}>
              <span style={{ ...styles.statNumber, color: '#ff9800' }}>{summary?.tasks?.pending || 0}</span>
              <span style={styles.statLabel}>待处理</span>
            </div>
            <div style={styles.statItem}>
              <span style={{ ...styles.statNumber, color: '#f44336' }}>{summary?.tasks?.overdue || 0}</span>
              <span style={styles.statLabel}>已过期</span>
            </div>
          </div>
          <div style={styles.progressBar}>
            <div 
              style={{ 
                ...styles.progressFill, 
                width: `${summary?.tasks?.completionRate || 0}%` 
              }} 
            />
          </div>
          <p style={styles.progressText}>完成率：{summary?.tasks?.completionRate || 0}%</p>
        </div>

        <div style={styles.card}>
          <h3 style={styles.cardTitle}>🧠 拖延类型</h3>
          {summary?.latestAssessment ? (
            <div style={styles.assessmentResult}>
              <div 
                style={{ 
                  ...styles.typeBadge, 
                  backgroundColor: getProcrastinationColor(summary.latestAssessment.result) 
                }}
              >
                {getProcrastinationLabel(summary.latestAssessment.result)}
              </div>
              <div style={styles.scores}>
                <div style={styles.scoreItem}>
                  <span style={styles.scoreLabel}>犹豫型</span>
                  <div style={styles.scoreBar}>
                    <div 
                      style={{ 
                        ...styles.scoreFill, 
                        width: `${(summary.latestAssessment.scores.hesitant / 20) * 100}%`,
                        backgroundColor: '#ff9800'
                      }} 
                    />
                  </div>
                  <span style={styles.scoreValue}>{summary.latestAssessment.scores.hesitant}</span>
                </div>
                <div style={styles.scoreItem}>
                  <span style={styles.scoreLabel}>冲动型</span>
                  <div style={styles.scoreBar}>
                    <div 
                      style={{ 
                        ...styles.scoreFill, 
                        width: `${(summary.latestAssessment.scores.impulsive / 20) * 100}%`,
                        backgroundColor: '#f44336'
                      }} 
                    />
                  </div>
                  <span style={styles.scoreValue}>{summary.latestAssessment.scores.impulsive}</span>
                </div>
                <div style={styles.scoreItem}>
                  <span style={styles.scoreLabel}>完美型</span>
                  <div style={styles.scoreBar}>
                    <div 
                      style={{ 
                        ...styles.scoreFill, 
                        width: `${(summary.latestAssessment.scores.perfectionist / 20) * 100}%`,
                        backgroundColor: '#2196f3'
                      }} 
                    />
                  </div>
                  <span style={styles.scoreValue}>{summary.latestAssessment.scores.perfectionist}</span>
                </div>
              </div>
              <button 
                onClick={() => navigate('/strategy')} 
                style={styles.strategyBtn}
              >
                查看干预策略 →
              </button>
            </div>
          ) : (
            <div style={styles.noAssessment}>
              <p>你还没有进行拖延类型评估</p>
              <button 
                onClick={() => navigate('/assessment')} 
                style={styles.assessmentBtn}
              >
                立即评估 →
              </button>
            </div>
          )}
        </div>

        <div style={styles.card}>
          <h3 style={styles.cardTitle}>⚡ 快捷操作</h3>
          <div style={styles.quickActions}>
            <button 
              onClick={() => navigate('/tasks')} 
              style={{ ...styles.actionBtn, backgroundColor: '#4caf50' }}
            >
              📝 管理任务
            </button>
            <button 
              onClick={() => navigate('/assessment')} 
              style={{ ...styles.actionBtn, backgroundColor: '#ff9800' }}
            >
              📊 重新评估
            </button>
            <button 
              onClick={() => navigate('/statistics')} 
              style={{ ...styles.actionBtn, backgroundColor: '#2196f3' }}
            >
              📈 查看统计
            </button>
            <button 
              onClick={() => navigate('/strategy')} 
              style={{ ...styles.actionBtn, backgroundColor: '#9c27b0' }}
            >
              💡 干预策略
            </button>
          </div>
        </div>

        <div style={styles.card}>
          <h3 style={styles.cardTitle}>💪 今日小贴士</h3>
          <div style={styles.tip}>
            <p style={styles.tipText}>
              "完成比完美更重要。不要等待最佳时机，现在就是开始的最好时刻。"
            </p>
            <p style={styles.tipAuthor}>— 拖延干预指南</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '1200px',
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
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '24px'
  },
  card: {
    background: 'white',
    padding: '24px',
    borderRadius: '16px',
    boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
  },
  cardTitle: {
    color: '#333',
    marginBottom: '20px',
    fontSize: '18px'
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '16px',
    marginBottom: '20px'
  },
  statItem: {
    textAlign: 'center',
    padding: '12px',
    background: '#f8f9fa',
    borderRadius: '8px'
  },
  statNumber: {
    display: 'block',
    fontSize: '28px',
    fontWeight: 'bold',
    color: '#333',
    marginBottom: '4px'
  },
  statLabel: {
    fontSize: '12px',
    color: '#666'
  },
  progressBar: {
    height: '8px',
    background: '#e0e0e0',
    borderRadius: '4px',
    overflow: 'hidden',
    marginBottom: '8px'
  },
  progressFill: {
    height: '100%',
    background: 'linear-gradient(90deg, #667eea, #764ba2)',
    borderRadius: '4px',
    transition: 'width 0.5s'
  },
  progressText: {
    textAlign: 'center',
    color: '#666',
    fontSize: '14px'
  },
  assessmentResult: {
    textAlign: 'center'
  },
  typeBadge: {
    display: 'inline-block',
    padding: '10px 24px',
    color: 'white',
    borderRadius: '25px',
    fontSize: '16px',
    fontWeight: 'bold',
    marginBottom: '20px'
  },
  scores: {
    textAlign: 'left',
    marginBottom: '20px'
  },
  scoreItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '12px'
  },
  scoreLabel: {
    width: '60px',
    fontSize: '12px',
    color: '#666'
  },
  scoreBar: {
    flex: 1,
    height: '8px',
    background: '#e0e0e0',
    borderRadius: '4px',
    overflow: 'hidden'
  },
  scoreFill: {
    height: '100%',
    borderRadius: '4px',
    transition: 'width 0.5s'
  },
  scoreValue: {
    width: '30px',
    fontSize: '14px',
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'right'
  },
  strategyBtn: {
    width: '100%',
    padding: '12px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'transform 0.2s'
  },
  noAssessment: {
    textAlign: 'center',
    padding: '20px 0'
  },
  assessmentBtn: {
    marginTop: '16px',
    padding: '12px 24px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer'
  },
  quickActions: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '12px'
  },
  actionBtn: {
    padding: '16px',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'transform 0.2s'
  },
  tip: {
    background: 'linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%)',
    padding: '20px',
    borderRadius: '12px',
    borderLeft: '4px solid #ff9800'
  },
  tipText: {
    color: '#333',
    fontStyle: 'italic',
    marginBottom: '12px',
    lineHeight: '1.6'
  },
  tipAuthor: {
    color: '#666',
    fontSize: '12px',
    textAlign: 'right'
  }
};

export default Dashboard;
