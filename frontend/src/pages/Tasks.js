import React, { useState, useEffect } from 'react';
import { taskAPI } from '../services/api';

const MAX_SUBTASKS = 20;
const MAX_DISPLAY_SUBTASKS = 10;
const MAX_SUBTASK_TITLE_LENGTH = 100;

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [expandedTasks, setExpandedTasks] = useState({});
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    deadline: '',
    priority: 'medium',
    subtasks: []
  });
  const [newSubtask, setNewSubtask] = useState('');

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    try {
      const response = await taskAPI.getTasks();
      setTasks(response.data);
    } catch (error) {
      console.error('加载任务失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    try {
      await taskAPI.createTask(newTask);
      setShowModal(false);
      setNewTask({
        title: '',
        description: '',
        deadline: '',
        priority: 'medium',
        subtasks: []
      });
      loadTasks();
    } catch (error) {
      console.error('创建任务失败:', error);
      alert('创建任务失败，请重试');
    }
  };

  const handleUpdateTaskStatus = async (taskId, status) => {
    try {
      await taskAPI.updateTask(taskId, { status });
      loadTasks();
    } catch (error) {
      console.error('更新任务失败:', error);
    }
  };

  const handleToggleSubtask = async (taskId, subtaskId, completed) => {
    try {
      await taskAPI.updateSubtask(taskId, subtaskId, { completed: !completed });
      loadTasks();
    } catch (error) {
      console.error('更新子任务失败:', error);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (window.confirm('确定要删除这个任务吗？')) {
      try {
        await taskAPI.deleteTask(taskId);
        loadTasks();
      } catch (error) {
        console.error('删除任务失败:', error);
      }
    }
  };

  const addSubtask = () => {
    const trimmedSubtask = newSubtask.trim();
    if (trimmedSubtask) {
      if (newTask.subtasks.length >= MAX_SUBTASKS) {
        alert(`子任务数量不能超过 ${MAX_SUBTASKS} 个`);
        return;
      }
      if (trimmedSubtask.length > MAX_SUBTASK_TITLE_LENGTH) {
        alert(`子任务标题长度不能超过 ${MAX_SUBTASK_TITLE_LENGTH} 个字符`);
        return;
      }
      setNewTask(prev => ({
        ...prev,
        subtasks: [...prev.subtasks, { title: trimmedSubtask, completed: false }]
      }));
      setNewSubtask('');
    }
  };

  const removeSubtask = (index) => {
    setNewTask(prev => ({
      ...prev,
      subtasks: prev.subtasks.filter((_, i) => i !== index)
    }));
  };

  const getStatusLabel = (status) => {
    const labels = {
      pending: '待处理',
      'in-progress': '进行中',
      completed: '已完成',
      cancelled: '已取消'
    };
    return labels[status] || status;
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: '#ff9800',
      'in-progress': '#2196f3',
      completed: '#4caf50',
      cancelled: '#9e9e9e'
    };
    return colors[status] || '#999';
  };

  const getPriorityLabel = (priority) => {
    const labels = {
      low: '低',
      medium: '中',
      high: '高'
    };
    return labels[priority] || priority;
  };

  const getPriorityColor = (priority) => {
    const colors = {
      low: '#4caf50',
      medium: '#ff9800',
      high: '#f44336'
    };
    return colors[priority] || '#999';
  };

  const isOverdue = (deadline) => {
    return new Date(deadline) < new Date() && !deadline;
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
        <div>
          <h1 style={styles.title}>📝 任务管理</h1>
          <p style={styles.subtitle}>管理你的任务，战胜拖延</p>
        </div>
        <button 
          onClick={() => setShowModal(true)} 
          style={styles.addBtn}
        >
          + 新建任务
        </button>
      </div>

      {tasks.length === 0 ? (
        <div style={styles.emptyState}>
          <div style={styles.emptyIcon}>📋</div>
          <h3>还没有任务</h3>
          <p>创建你的第一个任务，开始战胜拖延之旅</p>
          <button 
            onClick={() => setShowModal(true)} 
            style={styles.emptyBtn}
          >
            创建第一个任务
          </button>
        </div>
      ) : (
        <div style={styles.tasksGrid}>
          {tasks.map(task => (
            <div 
              key={task._id} 
              style={{
                ...styles.taskCard,
                ...(task.status === 'completed' ? styles.taskCompleted : {})
              }}
            >
              <div style={styles.taskHeader}>
                <h3 style={styles.taskTitle}>{task.title}</h3>
                <div style={styles.taskBadges}>
                  <span style={{
                    ...styles.statusBadge,
                    backgroundColor: getStatusColor(task.status)
                  }}>
                    {getStatusLabel(task.status)}
                  </span>
                  <span style={{
                    ...styles.priorityBadge,
                    borderColor: getPriorityColor(task.priority),
                    color: getPriorityColor(task.priority)
                  }}>
                    {getPriorityLabel(task.priority)}
                  </span>
                </div>
              </div>

              {task.description && (
                <p style={styles.taskDescription}>{task.description}</p>
              )}

              {task.subtasks && task.subtasks.length > 0 && (
                <div style={styles.subtasks}>
                  <p style={styles.subtasksTitle}>
                    子任务 ({task.subtasks.length})
                  </p>
                  {(expandedTasks[task._id] 
                    ? task.subtasks 
                    : task.subtasks.slice(0, MAX_DISPLAY_SUBTASKS)
                  ).map((subtask, index) => (
                    <div key={subtask._id || index} style={styles.subtaskItem}>
                      <input
                        type="checkbox"
                        checked={subtask.completed}
                        onChange={() => handleToggleSubtask(task._id, subtask._id, subtask.completed)}
                        style={styles.subtaskCheckbox}
                      />
                      <span style={{
                        ...styles.subtaskText,
                        ...(subtask.completed ? styles.subtaskDone : {})
                      }}>
                        {subtask.title}
                      </span>
                    </div>
                  )}
                  {task.subtasks.length > MAX_DISPLAY_SUBTASKS && (
                    <button
                      onClick={() => setExpandedTasks(prev => ({
                        ...prev,
                        [task._id]: !prev[task._id]
                      }))}
                      style={styles.expandBtn}
                    >
                      {expandedTasks[task._id] 
                        ? '收起' 
                        : `还有 ${task.subtasks.length - MAX_DISPLAY_SUBTASKS} 个子任务`
                      }
                    </button>
                  )}
                </div>
              )}

              <div style={styles.taskFooter}>
                <span style={{
                  ...styles.deadline,
                  ...(isOverdue(task.deadline) && task.status !== 'completed' ? styles.overdue : {})
                }}>
                  📅 {new Date(task.deadline).toLocaleDateString('zh-CN')}
                </span>
                <div style={styles.taskActions}>
                  {task.status !== 'completed' && (
                    <button
                      onClick={() => handleUpdateTaskStatus(task._id, 'completed')}
                      style={{ ...styles.actionBtn, backgroundColor: '#4caf50' }}
                    >
                      完成
                    </button>
                  )}
                  {task.status === 'pending' && (
                    <button
                      onClick={() => handleUpdateTaskStatus(task._id, 'in-progress')}
                      style={{ ...styles.actionBtn, backgroundColor: '#2196f3' }}
                    >
                      开始
                    </button>
                  )}
                  <button
                    onClick={() => handleDeleteTask(task._id)}
                    style={{ ...styles.actionBtn, backgroundColor: '#f44336' }}
                  >
                    删除
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div style={styles.modalOverlay}>
          <div style={styles.modal}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>新建任务</h2>
              <button 
                onClick={() => setShowModal(false)} 
                style={styles.closeBtn}
              >
                ×
              </button>
            </div>
            <form onSubmit={handleCreateTask} style={styles.form}>
              <div style={styles.formGroup}>
                <label style={styles.label}>任务标题 *</label>
                <input
                  type="text"
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  style={styles.input}
                  placeholder="输入任务标题"
                  required
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>任务描述</label>
                <textarea
                  value={newTask.description}
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  style={styles.textarea}
                  placeholder="输入任务描述"
                  rows={3}
                />
              </div>

              <div style={styles.formRow}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>截止日期 *</label>
                  <input
                    type="date"
                    value={newTask.deadline}
                    onChange={(e) => setNewTask({ ...newTask, deadline: e.target.value })}
                    style={styles.input}
                    required
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>优先级</label>
                  <select
                    value={newTask.priority}
                    onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                    style={styles.select}
                  >
                    <option value="low">低</option>
                    <option value="medium">中</option>
                    <option value="high">高</option>
                  </select>
                </div>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>
                  子任务 
                  <span style={styles.subtaskCount}>
                    ({newTask.subtasks.length}/{MAX_SUBTASKS})
                  </span>
                </label>
                <div style={styles.subtaskInput}>
                  <input
                    type="text"
                    value={newSubtask}
                    onChange={(e) => setNewSubtask(e.target.value.slice(0, MAX_SUBTASK_TITLE_LENGTH))}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSubtask())}
                    style={styles.input}
                    placeholder="输入子任务，按回车添加"
                    disabled={newTask.subtasks.length >= MAX_SUBTASKS}
                    maxLength={MAX_SUBTASK_TITLE_LENGTH}
                  />
                  <button 
                    type="button" 
                    onClick={addSubtask} 
                    style={{
                      ...styles.addSubtaskBtn,
                      ...(newTask.subtasks.length >= MAX_SUBTASKS ? styles.addSubtaskBtnDisabled : {})
                    }}
                    disabled={newTask.subtasks.length >= MAX_SUBTASKS}
                  >
                    添加
                  </button>
                </div>
                {newTask.subtasks.length > 0 && (
                  <div style={styles.subtaskList}>
                    {newTask.subtasks.map((subtask, index) => (
                      <div key={index} style={styles.subtag}>
                        <span>{subtask.title}</span>
                        <button 
                          type="button" 
                          onClick={() => removeSubtask(index)}
                          style={styles.removeSubtaskBtn}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div style={styles.modalFooter}>
                <button 
                  type="button" 
                  onClick={() => setShowModal(false)}
                  style={styles.cancelBtn}
                >
                  取消
                </button>
                <button type="submit" style={styles.submitBtn}>
                  创建任务
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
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
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  addBtn: {
    padding: '14px 28px',
    background: 'white',
    color: '#667eea',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
  },
  emptyState: {
    background: 'white',
    padding: '60px 40px',
    borderRadius: '16px',
    textAlign: 'center',
    boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
  },
  emptyIcon: {
    fontSize: '64px',
    marginBottom: '20px'
  },
  emptyBtn: {
    marginTop: '20px',
    padding: '14px 32px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer'
  },
  tasksGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
    gap: '20px'
  },
  taskCard: {
    background: 'white',
    padding: '24px',
    borderRadius: '16px',
    boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
  },
  taskCompleted: {
    opacity: 0.7
  },
  taskHeader: {
    marginBottom: '16px'
  },
  taskTitle: {
    color: '#333',
    marginBottom: '12px',
    fontSize: '18px'
  },
  taskBadges: {
    display: 'flex',
    gap: '8px'
  },
  statusBadge: {
    padding: '4px 12px',
    color: 'white',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: '600'
  },
  priorityBadge: {
    padding: '4px 12px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: '600',
    border: '2px solid'
  },
  taskDescription: {
    color: '#666',
    marginBottom: '16px',
    fontSize: '14px',
    lineHeight: '1.6'
  },
  subtasks: {
    marginBottom: '16px',
    padding: '12px',
    background: '#f8f9fa',
    borderRadius: '8px'
  },
  subtasksTitle: {
    color: '#666',
    marginBottom: '8px',
    fontSize: '12px',
    fontWeight: '600'
  },
  subtaskItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '4px 0'
  },
  subtaskCheckbox: {
    width: '16px',
    height: '16px',
    cursor: 'pointer'
  },
  subtaskText: {
    color: '#555',
    fontSize: '14px'
  },
  subtaskDone: {
    textDecoration: 'line-through',
    color: '#999'
  },
  taskFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: '16px',
    borderTop: '1px solid #e0e0e0'
  },
  deadline: {
    color: '#666',
    fontSize: '14px'
  },
  overdue: {
    color: '#f44336',
    fontWeight: '600'
  },
  taskActions: {
    display: 'flex',
    gap: '8px'
  },
  actionBtn: {
    padding: '6px 12px',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    fontSize: '12px',
    fontWeight: '600',
    cursor: 'pointer'
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0,0,0,0.5)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    padding: '20px'
  },
  modal: {
    background: 'white',
    borderRadius: '16px',
    width: '100%',
    maxWidth: '500px',
    maxHeight: '90vh',
    overflow: 'auto'
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '24px',
    borderBottom: '1px solid #e0e0e0'
  },
  modalTitle: {
    color: '#333',
    fontSize: '20px'
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    fontSize: '28px',
    color: '#999',
    cursor: 'pointer'
  },
  form: {
    padding: '24px'
  },
  formGroup: {
    marginBottom: '20px'
  },
  formRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px'
  },
  label: {
    display: 'block',
    color: '#555',
    marginBottom: '8px',
    fontSize: '14px',
    fontWeight: '600'
  },
  input: {
    width: '100%',
    padding: '12px',
    border: '2px solid #e0e0e0',
    borderRadius: '8px',
    fontSize: '14px',
    outline: 'none'
  },
  textarea: {
    width: '100%',
    padding: '12px',
    border: '2px solid #e0e0e0',
    borderRadius: '8px',
    fontSize: '14px',
    outline: 'none',
    resize: 'vertical'
  },
  select: {
    width: '100%',
    padding: '12px',
    border: '2px solid #e0e0e0',
    borderRadius: '8px',
    fontSize: '14px',
    outline: 'none',
    background: 'white'
  },
  subtaskInput: {
    display: 'flex',
    gap: '8px'
  },
  subtaskCount: {
    color: '#666',
    fontSize: '12px',
    fontWeight: 'normal',
    marginLeft: '8px'
  },
  addSubtaskBtn: {
    padding: '12px 20px',
    background: '#667eea',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    cursor: 'pointer',
    whiteSpace: 'nowrap'
  },
  addSubtaskBtnDisabled: {
    background: '#ccc',
    cursor: 'not-allowed'
  },
  expandBtn: {
    padding: '6px 12px',
    background: 'transparent',
    color: '#667eea',
    border: '1px solid #667eea',
    borderRadius: '16px',
    fontSize: '12px',
    cursor: 'pointer',
    marginTop: '8px',
    width: '100%'
  },
  subtaskList: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
    marginTop: '12px'
  },
  subtag: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '6px 12px',
    background: '#e3f2fd',
    borderRadius: '16px',
    fontSize: '13px',
    color: '#1976d2'
  },
  removeSubtaskBtn: {
    background: 'none',
    border: 'none',
    color: '#1976d2',
    fontSize: '16px',
    cursor: 'pointer',
    padding: 0,
    lineHeight: 1
  },
  modalFooter: {
    display: 'flex',
    gap: '12px',
    justifyContent: 'flex-end',
    marginTop: '24px',
    paddingTop: '20px',
    borderTop: '1px solid #e0e0e0'
  },
  cancelBtn: {
    padding: '12px 24px',
    background: '#f5f5f5',
    color: '#666',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    cursor: 'pointer'
  },
  submitBtn: {
    padding: '12px 24px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer'
  }
};

export default Tasks;
