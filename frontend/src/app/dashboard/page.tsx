'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import TaskModal from '@/components/TaskModal';
import { LogOut, Plus, Search, Trash2, Edit2, CheckCircle, Circle, ArrowLeft, ArrowRight } from 'lucide-react';

interface Task {
  id: string;
  title: string;
  description: string | null;
  status: string;
  createdAt: string;
}

export default function Dashboard() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  
  const [tasks, setTasks] = useState<Task[]>([]);
  const [totalTasks, setTotalTasks] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isFetching, setIsFetching] = useState(true);

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const fetchTasks = useCallback(async () => {
    try {
      setIsFetching(true);
      const res = await api.get('/tasks', {
        params: { page, limit: 5, search, status: statusFilter || undefined }
      });
      setTasks(res.data.data);
      setTotalTasks(res.data.meta.total);
      setTotalPages(res.data.meta.totalPages);
    } catch (error) {
      toast.error('Failed to load tasks');
    } finally {
      setIsFetching(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      fetchTasks();
    }
  }, [user, fetchTasks]);

  if (loading || !user) return <div style={{height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>Loading...</div>;

  const handleToggleTask = async (id: string, currentStatus: string) => {
    try {
      await api.patch(`/tasks/${id}/toggle`);
      fetchTasks();
    } catch (error) {
      toast.error('Failed to update task');
    }
  };

  const handleDeleteTask = async (id: string) => {
    if (!confirm('Are you sure you want to delete this task?')) return;
    try {
      await api.delete(`/tasks/${id}`);
      toast.success('Task deleted');
      fetchTasks();
    } catch (error) {
      toast.error('Failed to delete task');
    }
  };

  const handleModalSubmit = async (data: any) => {
    try {
      if (editingTask) {
        await api.patch(`/tasks/${editingTask.id}`, data);
        toast.success('Task updated');
      } else {
        await api.post('/tasks', data);
        toast.success('Task created');
      }
      setIsModalOpen(false);
      fetchTasks();
    } catch (error) {
      toast.error(editingTask ? 'Failed to update task' : 'Failed to create task');
    }
  };

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const openCreateModal = () => {
    setEditingTask(null);
    setIsModalOpen(true);
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', width: '100%', padding: '2rem' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ color: 'var(--primary)', margin: 0 }}>TaskMaster Pro</h1>
          <p style={{ color: 'var(--text-muted)' }}>Welcome back, {user.email}</p>
        </div>
        <button onClick={logout} className="btn btn-secondary" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <LogOut size={18} /> Logout
        </button>
      </header>

      <div className="glass-panel animate-fade-in" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: '1rem', flex: '1 1 300px' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input 
                type="text" 
                placeholder="Search tasks..." 
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                style={{ paddingLeft: '2.5rem' }}
              />
            </div>
            <select 
              value={statusFilter} 
              onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
              style={{ width: '150px' }}
            >
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>
          <button onClick={openCreateModal} className="btn btn-primary" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <Plus size={18} /> New Task
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {isFetching ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>Loading tasks...</div>
        ) : tasks.length === 0 ? (
          <div className="glass" style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
            No tasks found. Create a new one to get started!
          </div>
        ) : (
          tasks.map(task => (
            <div key={task.id} className="glass animate-fade-in" style={{ 
              display: 'flex', 
              alignItems: 'center', 
              padding: '1.25rem',
              gap: '1rem',
              borderLeft: `4px solid ${task.status === 'completed' ? 'var(--success)' : task.status === 'in-progress' ? 'var(--warning)' : 'var(--primary)'}`
            }}>
              <button 
                onClick={() => handleToggleTask(task.id, task.status)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: task.status === 'completed' ? 'var(--success)' : 'var(--text-muted)' }}
              >
                {task.status === 'completed' ? <CheckCircle size={24} /> : <Circle size={24} />}
              </button>
              
              <div style={{ flex: 1 }}>
                <h3 style={{ margin: 0, fontSize: '1.1rem', textDecoration: task.status === 'completed' ? 'line-through' : 'none', color: task.status === 'completed' ? 'var(--text-muted)' : 'inherit' }}>
                  {task.title}
                </h3>
                {task.description && (
                  <p style={{ margin: '0.25rem 0 0 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>{task.description}</p>
                )}
              </div>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <span style={{ 
                  padding: '0.25rem 0.75rem', 
                  borderRadius: '1rem', 
                  fontSize: '0.75rem', 
                  fontWeight: 600,
                  backgroundColor: 'rgba(255,255,255,0.1)',
                  marginRight: '1rem',
                  display: 'flex',
                  alignItems: 'center'
                }}>
                  {task.status.replace('-', ' ').toUpperCase()}
                </span>
                
                <button 
                  onClick={() => openEditModal(task)}
                  className="btn btn-secondary"
                  style={{ padding: '0.5rem' }}
                  title="Edit"
                >
                  <Edit2 size={16} />
                </button>
                <button 
                  onClick={() => handleDeleteTask(task.id)}
                  className="btn btn-secondary"
                  style={{ padding: '0.5rem', color: 'var(--danger)' }}
                  title="Delete"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '1rem', marginTop: '2rem' }}>
          <button 
            className="btn btn-secondary" 
            style={{ padding: '0.5rem' }}
            disabled={page === 1}
            onClick={() => setPage(p => Math.max(1, p - 1))}
          >
            <ArrowLeft size={18} />
          </button>
          <span style={{ color: 'var(--text-muted)' }}>Page {page} of {totalPages}</span>
          <button 
            className="btn btn-secondary" 
            style={{ padding: '0.5rem' }}
            disabled={page === totalPages}
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
          >
            <ArrowRight size={18} />
          </button>
        </div>
      )}

      <TaskModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSubmit={handleModalSubmit}
        initialData={editingTask}
      />
    </div>
  );
}
