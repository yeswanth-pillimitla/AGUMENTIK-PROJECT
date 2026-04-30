import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { createTask } from '../features/tasks/taskSlice';
import { PlusCircle } from 'lucide-react';

function TaskForm() {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Work',
    priority: 'Medium',
    deadline: '',
  });

  const { title, description, category, priority, deadline } = formData;

  const dispatch = useDispatch();

  const onChange = (e) => {
    setFormData((prevState) => ({
      ...prevState,
      [e.target.name]: e.target.value,
    }));
  };

  const onSubmit = (e) => {
    e.preventDefault();
    dispatch(createTask(formData));
    setFormData({
      title: '',
      description: '',
      category: 'Work',
      priority: 'Medium',
      deadline: '',
    });
  };

  return (
    <section className="card">
      <h2 style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <PlusCircle size={24} color="#6366f1" /> Create New Task
      </h2>
      <form onSubmit={onSubmit}>
        <div className="form-group">
          <label htmlFor="title">Title</label>
          <input
            type="text"
            name="title"
            id="title"
            value={title}
            onChange={onChange}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea
            name="description"
            id="description"
            value={description}
            onChange={onChange}
            rows="3"
            required
          ></textarea>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
            <div className="form-group">
                <label htmlFor="category">Category</label>
                <select name="category" id="category" value={category} onChange={onChange}>
                    <option value="Work">Work</option>
                    <option value="Personal">Personal</option>
                    <option value="Shopping">Shopping</option>
                    <option value="Health">Health</option>
                    <option value="Others">Others</option>
                </select>
            </div>
            <div className="form-group">
                <label htmlFor="priority">Priority</label>
                <select name="priority" id="priority" value={priority} onChange={onChange}>
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                </select>
            </div>
        </div>
        <div className="form-group">
          <label htmlFor="deadline">Deadline</label>
          <input
            type="datetime-local"
            name="deadline"
            id="deadline"
            value={deadline}
            onChange={onChange}
            required
          />
        </div>
        <button className="btn btn-primary" type="submit" style={{ width: '100%' }}>
          Add Task
        </button>
      </form>
    </section>
  );
}

export default TaskForm;
