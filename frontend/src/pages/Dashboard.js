import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const Dashboard = () => {
  const [projects, setProjects] = useState([]);
  const [formData, setFormData] = useState({
    project_title: '',
    series_name: '',
    volume: '',
    chapter: '',
  });
  const [error, setError] = useState('');
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/projects', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.ok) {
          const data = await res.json();
          setProjects(data);
        } else {
          setError('Failed to fetch projects');
        }
      } catch (err) {
        setError('An error occurred while fetching projects.');
      }
    };

    fetchProjects();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        const newProject = await res.json();
        setProjects([newProject, ...projects]);
        setFormData({
          project_title: '',
          series_name: '',
          volume: '',
          chapter: '',
        });
      } else {
        const data = await res.json();
        setError(data.message || 'Failed to create project');
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    }
  };

  return (
    <div>
      <h2>Dashboard</h2>
      <h3>Welcome, {user && user.username}!</h3>

      <div>
        <h3>Create a New Project</h3>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            name="project_title"
            placeholder="Project Title"
            value={formData.project_title}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="series_name"
            placeholder="Series Name"
            value={formData.series_name}
            onChange={handleChange}
          />
          <input
            type="number"
            name="volume"
            placeholder="Volume"
            value={formData.volume}
            onChange={handleChange}
          />
          <input
            type="number"
            name="chapter"
            placeholder="Chapter"
            value={formData.chapter}
            onChange={handleChange}
          />
          <button type="submit">Create Project</button>
        </form>
        {error && <p style={{ color: 'red' }}>{error}</p>}
      </div>

      <div>
        <h3>Your Projects</h3>
        {projects.length > 0 ? (
          <ul>
            {projects.map((project) => (
              <li key={project.id}>
                <strong>{project.project_title}</strong>
                {project.series_name && ` - ${project.series_name}`}
                {project.volume && `, Vol. ${project.volume}`}
                {project.chapter && `, Ch. ${project.chapter}`}
              </li>
            ))}
          </ul>
        ) : (
          <p>You don't have any projects yet.</p>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
