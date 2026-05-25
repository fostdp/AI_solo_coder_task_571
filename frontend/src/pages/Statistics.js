import React, { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import { statsAPI } from '../services/api';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

const Statistics = () => {
  const [completionData, setCompletionData] = useState(null);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [completionRes, summaryRes] = await Promise.all([
        statsAPI.getCompletionRate(14),
        statsAPI.getSummary()
      ]);
      setCompletionData(completionRes.data);
      setSummary(summaryRes.data);
    } catch (error) {
      console.error('加载统计数据失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const lineChartData = {
    labels: completionData?.dailyData?.slice(-14).map(d => d.date.slice(5)) || [],
    datasets: [
      {
        label: '任务完成率 (%)',
        data: completionData?.dailyData?.slice(-14).map(d => d.taskCompletionRate) || [],
        borderColor: 'rgb(102, 126, 234)',
        backgroundColor: 'rgba(102, 126, 234, 0.1)',
        tension: 0.4,
        fill: true
      }
    ]
  };

  const barChartData = {
    labels: ['待处理', '进行中', '已完成', '已过期'],
    datasets: [
      {
        label: '任务数量',
        data: [
          summary?.tasks?.pending || 0,
          summary?.tasks?.inProgress || 0,
          summary?.tasks?.completed || 0,
          summary?.tasks?.overdue || 0
        ],
        backgroundColor: [
          'rgba(255, 152, 0, 0.7)',
          'rgba(33, 150, 243, 0.7)',
          'rgba(76, 175, 80, 0.7)',
          'rgba(244, 67, 54, 0.7)'
        ],
        borderColor: [
          'rgb(255, 152, 0)',
          'rgb(33, 150, 243)',
          'rgb(76, 175, 80)',
          'rgb(244, 67, 54)'
        ],
        borderWidth: 1
      }
    ]
  };

  const doughnutData = {
    labels: ['已完成', '未完成'],
    datasets: [
      {
        data: [
          summary?.tasks?.completed || 0,
          (summary?.tasks?.total || 0) - (summary?.tasks?.completed || 0)
        ],
        backgroundColor: [
          'rgba(76, 175, 80, 0.7)',
          'rgba(158, 158, 158, 0.3)'
        ],
        borderColor: [
          'rgb(76, 175, 80)',
          'rgb(158, 158, 158)'
        ],
        borderWidth: 1
      }
    ]
  };

  const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'bottom'
    }
  }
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
        <h1 style={styles.title}>📊 统计分析</h1>
        <p style={styles.subtitle}>追踪你的进度，战胜拖延</p>
      </div>

      <div style={styles.statsRow}>
        <div style={styles.statCard}>
          <div style={styles.statIcon}>📋</div>
          <div style={styles.statNumber}>{summary?.tasks?.total || 0}</div>
          <div style={styles.statLabel}>总任务数</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statIcon}>✅</div>
          <div style={styles.statNumber}>{summary?.tasks?.completed || 0}</div>
          <div style={styles.statLabel}>已完成</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statIcon}>🎯</div>
          <div style={styles.statNumber}>{summary?.tasks?.completionRate || 0}%</div>
          <div style={styles.statLabel}>完成率</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statIcon}>⚠️</div>
          <div style={styles.statNumber}>{summary?.tasks?.overdue || 0}</div>
          <div style={styles.statLabel}>已过期</div>
        </div>
      </div>

      <div style={styles.chartsGrid}>
        <div style={styles.chartCard}>
          <h3 style={styles.chartTitle}>📈 近14天完成率趋势</h3>
          <div style={styles.chartContainer}>
            <Line data={lineChartData} options={chartOptions} />
          </div>
        </div>

        <div style={styles.chartCard}>
          <h3 style={styles.chartTitle}>📊 任务状态分布</h3>
          <div style={styles.chartContainer}>
            <Bar data={barChartData} options={chartOptions} />
          </div>
        </div>

        <div style={styles.chartCard}>
          <h3 style={styles.chartTitle}>🎯 完成情况占比</h3>
          <div style={styles.smallChartContainer}>
            <Doughnut data={doughnutData} options={chartOptions} />
          </div>
        </div>

        <div style={styles.chartCard}>
          <h3 style={styles.chartTitle}>💡 拖延干预小贴士</h3>
          <div style={styles.tipsContainer}>
            <div style={styles.tipItem}>
              <span style={styles.tipIcon}>⏰</span>
              <div style={styles.tipContent}>
                <strong>番茄工作法</strong>
                <p>25分钟专注工作，5分钟休息，每4个周期休息15-30分钟</p>
              </div>
            </div>
            <div style={styles.tipItem}>
              <span style={styles.tipIcon}>🎯</span>
              <div style={styles.tipContent}>
                <strong>最小可行启动</strong>
                <p>不要追求完美开始，找到最小的可执行步骤立即开始</p>
              </div>
            </div>
            <div style={styles.tipItem}>
              <span style={styles.tipIcon}>📝</span>
              <div style={styles.tipContent}>
                <strong>任务拆解</strong>
                <p>将大任务拆分为小任务，每完成一个小任务都能获得成就感</p>
              </div>
            </div>
            <div style={styles.tipItem}>
              <span style={styles.tipIcon}>🔇</span>
              <div style={styles.tipContent}>
                <strong>环境干扰控制</strong>
                <p>工作时将手机静音，关闭社交媒体通知，创造专注环境</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {summary?.latestAssessment && (
        <div style={styles.assessmentCard}>
          <h3 style={styles.assessmentTitle}>🧠 最近评估结果</h3>
          <div style={styles.assessmentContent}>
            <div style={styles.assessmentType}>
              <span style={styles.assessmentTypeLabel}>拖延类型：</span>
              <strong style={styles.assessmentTypeValue}>
                {summary.latestAssessment.result === 'hesitant' && '犹豫型 🤔'}
                {summary.latestAssessment.result === 'impulsive' && '冲动型 ⚡'}
                {summary.latestAssessment.result === 'perfectionist' && '完美型 ✨'}
              </strong>
            </div>
            <div style={styles.assessmentScores}>
              <div style={styles.scoreBar}>
                <span style={styles.scoreLabel}>犹豫型</span>
                <div style={styles.scoreTrack}>
                  <div 
                    style={{ 
                      ...styles.scoreFill, 
                      width: `${(summary.latestAssessment.scores.hesitant / 20) * 100}%,
                      backgroundColor: '#ff9800'
                    }} 
                  />
                </div>
                <span style={styles.scoreValue}>{summary.latestAssessment.scores.hesitant}</span>
              </div>
              <div style={styles.scoreBar}>
                <span style={styles.scoreLabel}>冲动型</span>
                <div style={styles.scoreTrack}>
                  <div 
                    style={{ 
                      ...styles.scoreFill, 
                      width: `${(summary.latestAssessment.scores.impulsive / 20) * 100}%,
                      backgroundColor: '#f44336'
                    }} 
                  />
                </div>
                <span style={styles.scoreValue}>{summary.latestAssessment.scores.impulsive}</span>
              </div>
              <div style={styles.scoreBar}>
                <span style={styles.scoreLabel}>完美型</span>
                <div style={styles.scoreTrack}>
                  <div 
                    style={{ 
                      ...styles.scoreFill, 
                      width: `${(summary.latestAssessment.scores.perfectionist / 20) * 100}%,
                      backgroundColor: '#2196f3'
                    }} 
                  />
                </div>
                <span style={styles.scoreValue}>{summary.latestAssessment.scores.perfectionist}</span>
              </div>
            </div>
            <p style={styles.assessmentDate}>
              评估日期：{new Date(summary.latestAssessment.date).toLocaleDateString('zh-CN')}
            </p>
          </div>
        </div>
      )}

      <div style={styles.motivationCard}>
        <div style={styles.motivationContent}>
          <span style={styles.motivationIcon}>💪</span>
          <div>
            <h3 style={styles.motivationTitle}>继续加油！</h3>
            <p style={styles.motivationText}>
              每完成一个任务，你都在战胜拖延的道路上前进了一步。坚持就是胜利！</p>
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
  statsRow: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '20px',
    marginBottom: '30px'
  },
  statCard: {
    background: 'white',
    padding: '24px',
    borderRadius: '16px',
    textAlign: 'center',
    boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
  },
  statIcon: {
    fontSize: '32px',
    marginBottom: '8px'
  },
  statNumber: {
    fontSize: '36px',
    fontWeight: 'bold',
    color: '#667eea',
    marginBottom: '4px'
  },
  statLabel: {
    color: '#666',
    fontSize: '14px'
  },
  chartsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '24px',
    marginBottom: '30px'
  },
  chartCard: {
    background: 'white',
    padding: '24px',
    borderRadius: '16px',
    boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
  },
  chartTitle: {
    color: '#333',
    marginBottom: '20px',
    fontSize: '18px'
  },
  chartContainer: {
    height: '300px'
  },
  smallChartContainer: {
    height: '250px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  tipsContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  tipItem: {
    display: 'flex',
    gap: '12px',
    padding: '16px',
    background: '#f8f9fa',
    borderRadius: '12px'
  },
  tipIcon: {
    fontSize: '24px'
  },
  tipContent: {
    flex: 1
  },
  assessmentCard: {
    background: 'white',
    padding: '30px',
    borderRadius: '16px',
    marginBottom: '24px',
    boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
  },
  assessmentTitle: {
    color: '#333',
    marginBottom: '20px',
    fontSize: '18px'
  },
  assessmentContent: {
    padding: '20px',
    background: '#f8f9fa',
    borderRadius: '12px'
  },
  assessmentType: {
    marginBottom: '20px',
    fontSize: '16px'
  },
  assessmentTypeLabel: {
    color: '#666'
  },
  assessmentTypeValue: {
    color: '#667eea',
    marginLeft: '8px'
  },
  assessmentScores: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    marginBottom: '20px'
  },
  scoreBar: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  scoreLabel: {
    width: '60px',
    fontSize: '14px',
    color: '#666'
  },
  scoreTrack: {
    flex: 1,
    height: '10px',
    background: '#e0e0e0',
    borderRadius: '5px',
    overflow: 'hidden'
  },
  scoreFill: {
    height: '100%',
    borderRadius: '5px',
    transition: 'width 0.5s'
  },
  scoreValue: {
    width: '30px',
    fontSize: '14px',
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'right'
  },
  assessmentDate: {
    color: '#999',
    fontSize: '14px',
    textAlign: 'right'
  },
  motivationCard: {
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    padding: '30px',
    borderRadius: '16px',
    color: 'white'
  },
  motivationContent: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px'
  },
  motivationIcon: {
    fontSize: '48px'
  },
  motivationTitle: {
    marginBottom: '8px',
    fontSize: '20px'
  },
  motivationText: {
    fontSize: '16px',
    opacity: 0.9,
    lineHeight: '1.6'
  }
};

export default Statistics;
