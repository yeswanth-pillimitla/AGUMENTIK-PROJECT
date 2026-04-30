import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import TaskForm from '../components/TaskForm';
import Spinner from '../components/Spinner';
import { getTasks, reset, taskReceived, taskUpdated, taskDeleted, updateTask, deleteTask } from '../features/tasks/taskSlice';
import { io } from 'socket.io-client';
import { Pie } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Trash2, CheckCircle, Clock, AlertCircle, Calendar } from 'lucide-react';

ChartJS.register(ArcElement, Tooltip, Legend);

function Dashboard() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.auth);
  const { tasks, isLoading, isError, message } = useSelector(
    (state) => state.tasks
  );

  // Fetch tasks on mount
  useEffect(() => {
    if (!user) {
      navigate('/login');
    } else {
      dispatch(getTasks());
    }
    
    return () => {
      dispatch(reset());
    };
  }, [user, navigate, dispatch]);

  // Socket.io connection
  useEffect(() => {
    if (!user) return;

    const socketUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    const socket = io(socketUrl);
    
    socket.on('connect', () => {
      socket.emit('join', user._id);
    });

    socket.on('task_created', (task) => {
      dispatch(taskReceived(task));
    });

    socket.on('task_updated', (task) => {
      dispatch(taskUpdated(task));
    });

    socket.on('task_deleted', (id) => {
      dispatch(taskDeleted(id));
    });

    return () => {
      socket.disconnect();
    };
  }, [user, dispatch]);

  const onToggleStatus = (task) => {
    const newStatus = task.status === 'Completed' ? 'Pending' : 'Completed';
    dispatch(updateTask({ id: task._id, taskData: { status: newStatus } }));
  };

  if (isLoading) {
    return <Spinner />;
  }

  // Chart Data
  const completedCount = tasks.filter(t => t.status === 'Completed').length;
  const pendingCount = tasks.length - completedCount;

  const chartData = {
    labels: ['Completed', 'Pending'],
    datasets: [
      {
        data: [completedCount, pendingCount],
        backgroundColor: ['#10b981', '#6366f1'],
        borderColor: ['#064e3b', '#312e81'],
        borderWidth: 1,
      },
    ],
  };

  return (
    <div className="container animate-fade">
      <section style={{ marginBottom: '30px' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: '700' }}>Hello, {user && user.name} </h1>
        <p style={{ color: '#94a3b8' }}>Here's what's happening with your productivity today.</p>
      </section>

      <div className="dashboard-grid">
        <div className="tasks-section">
          <TaskForm />

          <div className="tasks-list" style={{ marginTop: '30px' }}>
            <h2 style={{ marginBottom: '20px' }}>Your Tasks ({tasks.length})</h2>
            {tasks.length > 0 ? (
              tasks.map((task) => (
                <div key={task._id} className="task-item" style={{ borderLeftColor: task.priority === 'High' ? '#ef4444' : task.priority === 'Medium' ? '#f59e0b' : '#10b981' }}>
                  <div className="task-info">
                    <h3 style={{ textDecoration: task.status === 'Completed' ? 'line-through' : 'none', color: task.status === 'Completed' ? '#94a3b8' : 'white' }}>
                        {task.title}
                    </h3>
                    <p>{task.description}</p>
                    <div className="task-meta">
                      <span className={`badge badge-${task.category.toLowerCase()}`}>{task.category}</span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <Calendar size={14} /> {new Date(task.deadline).toLocaleDateString()}
                      </span>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: task.priority === 'High' ? '#ef4444' : '#94a3b8' }}>
                        <AlertCircle size={14} /> {task.priority}
                      </span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button 
                        onClick={() => onToggleStatus(task)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: task.status === 'Completed' ? '#10b981' : '#94a3b8' }}
                    >
                      <CheckCircle size={24} />
                    </button>
                    <button 
                        onClick={() => dispatch(deleteTask(task._id))}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444' }}
                    >
                      <Trash2 size={24} />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="card" style={{ textAlign: 'center', color: '#94a3b8' }}>
                <Clock size={48} style={{ margin: '0 auto 15px', opacity: 0.5 }} />
                <p>No tasks found. Start by adding one above!</p>
              </div>
            )}
          </div>
        </div>

        <div className="insights-section">
          <div className="card">
            <h2 style={{ marginBottom: '20px' }}>Productivity Insights</h2>
            <div style={{ padding: '20px' }}>
                <Pie data={chartData} options={{ 
                    plugins: { 
                        legend: { labels: { color: 'white', font: { family: 'Outfit' } } } 
                    } 
                }} />
            </div>
            <div style={{ marginTop: '20px', textAlign: 'center' }}>
                <p style={{ fontSize: '1.2rem', fontWeight: '600' }}>
                    {tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0}% Complete
                </p>
                <p style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Keep it up!</p>
            </div>
          </div>
          
          <div className="card">
            <h3 style={{ marginBottom: '15px' }}>Quick Stats</h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                <span>Total Tasks:</span>
                <span style={{ fontWeight: '600' }}>{tasks.length}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                <span>Completed:</span>
                <span style={{ fontWeight: '600', color: '#10b981' }}>{completedCount}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Pending:</span>
                <span style={{ fontWeight: '600', color: '#6366f1' }}>{pendingCount}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
