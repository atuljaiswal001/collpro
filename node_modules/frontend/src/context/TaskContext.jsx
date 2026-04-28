import { createContext, useState, useContext, useCallback } from 'react';
import axios from 'axios';
import { AuthContext } from './AuthContext';

export const TaskContext = createContext();

export const TaskProvider = ({ children }) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const { user, logout } = useContext(AuthContext);

  const getConfig = useCallback(() => {
    return {
      headers: {
        Authorization: `Bearer ${user?.token}`,
      },
    };
  }, [user]);

  const fetchTasks = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await axios.get('/api/tasks', getConfig());
      setTasks(res.data);
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
      }
      console.error('Error fetching tasks', err);
    } finally {
      setLoading(false);
    }
  }, [user, getConfig, logout]);

  const addTask = async (title, manualPriority) => {
    try {
      const res = await axios.post('/api/tasks', { title, manualPriority }, getConfig());
      setTasks([res.data, ...tasks]);
      return true;
    } catch (err) {
      console.error('Error adding task', err);
      return false;
    }
  };

  const updateTask = async (id, updates) => {
    try {
      const res = await axios.put(`/api/tasks/${id}`, updates, getConfig());
      setTasks(tasks.map((task) => (task._id === id ? res.data : task)));
      return true;
    } catch (err) {
      console.error('Error updating task', err);
      return false;
    }
  };

  const deleteTask = async (id) => {
    try {
      await axios.delete(`/api/tasks/${id}`, getConfig());
      setTasks(tasks.filter((task) => task._id !== id));
      return true;
    } catch (err) {
      console.error('Error deleting task', err);
      return false;
    }
  };

  return (
    <TaskContext.Provider value={{ tasks, loading, fetchTasks, addTask, updateTask, deleteTask }}>
      {children}
    </TaskContext.Provider>
  );
};
