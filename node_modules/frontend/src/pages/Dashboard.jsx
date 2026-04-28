import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { TaskContext } from '../context/TaskContext';
import { motion, AnimatePresence } from 'framer-motion';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';
import { LogOut, Plus, CheckCircle, Circle, Trash2, BrainCircuit } from 'lucide-react';

const Dashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const { tasks, fetchTasks, addTask, updateTask, deleteTask, loading } = useContext(TaskContext);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [priorityMode, setPriorityMode] = useState('auto');
  const [isTyping, setIsTyping] = useState(false);
  const [date, setDate] = useState(new Date());

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    
    // Pass manual priority if it's not set to 'auto'
    const manualPriority = priorityMode !== 'auto' ? priorityMode : undefined;
    
    await addTask(newTaskTitle, manualPriority);
    setNewTaskTitle('');
    setPriorityMode('auto');
  };

  const seedMockData = async () => {
    try {
      await fetch('/api/tasks/seed', {
        headers: { Authorization: `Bearer ${user?.token}` }
      });
      await fetchTasks(); // Refresh tasks after seeding
    } catch (err) {
      console.error('Error seeding data', err);
    }
  };

  const pendingTasks = tasks.filter((t) => t.status === 'pending');
  const completedTasks = tasks.filter((t) => t.status === 'completed');

  // Logic for marking dates that have completed tasks
  const tileClassName = ({ date, view }) => {
    if (view === 'month') {
      const isCompletedOnDate = completedTasks.some(
        (task) => 
          task.completedAt && 
          new Date(task.completedAt).toDateString() === date.toDateString()
      );
      if (isCompletedOnDate) {
        return 'react-calendar__tile--active';
      }
    }
    return null;
  };

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'high': return 'var(--priority-high)';
      case 'medium': return 'var(--priority-medium)';
      case 'low': return 'var(--priority-low)';
      default: return 'var(--text-secondary)';
    }
  };

  return (
    <div style={{ padding: '24px', maxWidth: '1400px', margin: '0 auto', width: '100%' }}>
      {/* Header */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div>
          <h1 style={{ fontSize: '32px', fontWeight: 'bold' }}>Hello, {user?.name?.split(' ')[0]}</h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>Let's crush your goals today.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button 
            onClick={seedMockData}
            style={{ background: 'transparent', border: '1px solid var(--panel-border)', color: 'var(--text-primary)', padding: '10px 16px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <BrainCircuit size={18} /> Seed Data
          </button>
          <button 
            onClick={logout}
            style={{ background: 'transparent', border: '1px solid var(--panel-border)', color: 'var(--text-primary)', padding: '10px 16px', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}
          >
            <LogOut size={18} /> Logout
          </button>
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '24px' }}>
        
        {/* Left Column: Task Entry & Working Area */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Task Entry Panel */}
          <motion.div className="glass-panel" style={{ padding: '24px' }} layout>
            <h2 style={{ fontSize: '20px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <BrainCircuit color="var(--accent-color)" /> Create Task
            </h2>
            <form onSubmit={handleAddTask} style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <div style={{ flex: '1 1 200px', position: 'relative' }}>
                <input 
                  type="text" 
                  value={newTaskTitle}
                  onChange={(e) => {
                    setNewTaskTitle(e.target.value);
                    setIsTyping(e.target.value.length > 0);
                  }}
                  placeholder={priorityMode === 'auto' ? "e.g. Finish ASAP (AI will set priority)" : "Enter task title..."}
                  style={{ paddingRight: '40px' }}
                />
                {isTyping && priorityMode === 'auto' && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    style={{ position: 'absolute', right: '12px', top: '12px', color: 'var(--accent-color)' }}
                  >
                    <BrainCircuit size={18} />
                  </motion.div>
                )}
              </div>
              
              <select 
                value={priorityMode} 
                onChange={(e) => setPriorityMode(e.target.value)}
                style={{
                  background: 'rgba(0, 0, 0, 0.2)',
                  border: '1px solid var(--panel-border)',
                  color: 'var(--text-primary)',
                  padding: '12px',
                  borderRadius: '8px',
                  outline: 'none',
                  flex: '0 0 auto'
                }}
              >
                <option value="auto">✨ AI Auto</option>
                <option value="high">🔴 High</option>
                <option value="medium">🟡 Medium</option>
                <option value="low">🟢 Low</option>
              </select>

              <button type="submit" className="primary-btn" style={{ padding: '0 16px', flex: '0 0 auto' }}>
                <Plus size={20} />
              </button>
            </form>
          </motion.div>

          {/* Working Area (Pending Tasks) */}
          <motion.div className="glass-panel" style={{ padding: '24px', flex: 1 }} layout>
            <h2 style={{ fontSize: '20px', marginBottom: '24px' }}>Working Area ({pendingTasks.length})</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <AnimatePresence>
                {pendingTasks.map((task) => (
                  <motion.div 
                    key={task._id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    layout
                    style={{ 
                      background: 'rgba(255,255,255,0.03)', 
                      borderLeft: `4px solid ${getPriorityColor(task.priority)}`,
                      padding: '16px',
                      borderRadius: '8px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '16px'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1 }}>
                      <button 
                        onClick={() => updateTask(task._id, { status: 'completed' })}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
                      >
                        <Circle size={24} />
                      </button>
                      <div>
                        <p style={{ fontSize: '16px', fontWeight: '500' }}>{task.title}</p>
                        <span style={{ fontSize: '12px', color: getPriorityColor(task.priority), textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: '600' }}>
                          {task.priority} Priority
                        </span>
                      </div>
                    </div>
                    <button 
                      onClick={() => deleteTask(task._id)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}
                    >
                      <Trash2 size={18} />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
              {pendingTasks.length === 0 && !loading && (
                <p style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '20px 0' }}>No pending tasks. You're all caught up!</p>
              )}
            </div>
          </motion.div>

        </div>

        {/* Right Column: Calendar & Completed */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Statistics / Completion Info */}
          <motion.div className="glass-panel" style={{ padding: '24px' }} layout>
            <h2 style={{ fontSize: '20px', marginBottom: '8px' }}>Completion Stats</h2>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '12px' }}>
              <span style={{ fontSize: '48px', fontWeight: 'bold', lineHeight: 1, color: 'var(--accent-color)' }}>
                {completedTasks.length}
              </span>
              <span style={{ color: 'var(--text-secondary)', paddingBottom: '8px' }}>tasks completed total</span>
            </div>
          </motion.div>

          {/* Calendar Widget */}
          <motion.div className="glass-panel" style={{ padding: '24px' }} layout>
            <h2 style={{ fontSize: '20px', marginBottom: '16px' }}>Activity Calendar</h2>
            <Calendar 
              onChange={setDate} 
              value={date} 
              tileClassName={tileClassName}
            />
            <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginTop: '16px', textAlign: 'center' }}>
              Dates highlighted have completed tasks.
            </p>
          </motion.div>

          {/* Completion Area */}
          <motion.div className="glass-panel" style={{ padding: '24px', flex: 1 }} layout>
            <h2 style={{ fontSize: '20px', marginBottom: '24px' }}>Recently Completed</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <AnimatePresence>
                {completedTasks.slice(0, 5).map((task) => (
                  <motion.div 
                    key={task._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    layout
                    style={{ 
                      background: 'rgba(255,255,255,0.02)', 
                      padding: '16px',
                      borderRadius: '8px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      opacity: 0.7
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', textDecoration: 'line-through' }}>
                      <CheckCircle size={20} color="var(--priority-low)" />
                      <p>{task.title}</p>
                    </div>
                    <button 
                      onClick={() => updateTask(task._id, { status: 'pending' })}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', fontSize: '12px', textDecoration: 'underline' }}
                    >
                      Undo
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </motion.div>

        </div>

      </div>
    </div>
  );
};

export default Dashboard;
