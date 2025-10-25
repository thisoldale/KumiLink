import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [projects, setProjects] = useState([]);
  const [title, setTitle] = useState('');
  const [series, setSeries] = useState('');
  const [volume, setVolume] = useState('');
  const [chapter, setChapter] = useState('');
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await fetch('/api/projects', {
          headers: {
            'Authorization': `Bearer ${user.token}`,
          },
        });
        if (!response.ok) {
          throw new Error('Failed to fetch projects');
        }
        const data = await response.json();
        setProjects(data);
      } catch (err) {
        setError(err.message);
      }
    };
    if (user) {
      fetchProjects();
    }
  }, [user]);

  const handleCreateProject = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`,
        },
        body: JSON.stringify({ title, series, volume, chapter }),
      });
      if (!response.ok) {
        throw new Error('Failed to create project');
      }
      const newProject = await response.json();
      setProjects([...projects, newProject]);
      setTitle('');
      setSeries('');
      setVolume('');
      setChapter('');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h2>Dashboard</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}

      <h3>Create New Project</h3>
      <form onSubmit={handleCreateProject}>
        <div>
          <label>Title:</label>
          <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} required />
        </div>
        <div>
          <label>Series:</label>
          <input type="text" value={series} onChange={(e) => setSeries(e.target.value)} />
        </div>
        <div>
          <label>Volume:</label>
          <input type="number" value={volume} onChange={(e) => setVolume(e.target.value)} />
        </div>
        <div>
          <label>Chapter:</label>
          <input type="number" value={chapter} onChange={(e) => setChapter(e.target.value)} />
        </div>
        <button type="submit">Create Project</button>
      </form>

      <hr />

      <h3>My Projects</h3>
      {projects.length === 0 ? (
        <p>You have no projects yet.</p>
      ) : (
        <ul>
          {projects.map((project) => (
            <li key={project.id}>
              <Link to={`/project/${project.id}`}>
                {project.title} (Series: {project.series || 'N/A'}, Vol: {project.volume || 'N/A'}, Ch: {project.chapter || 'N/A'})
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default Dashboard;
