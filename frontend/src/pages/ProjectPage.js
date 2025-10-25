import React, { useState, useEffect, useContext } from 'react';
import { useParams } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const ProjectPage = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const [project, setProject] = useState(null);
  const [pages, setPages] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const fetchProjectData = async () => {
      try {
        // Fetch project details
        const projectRes = await fetch(`/api/projects/${id}`, {
          headers: { 'Authorization': `Bearer ${user.token}` },
        });
        if (!projectRes.ok) throw new Error('Failed to fetch project details.');
        const projectData = await projectRes.json();
        setProject(projectData);

        // Fetch project pages
        const pagesRes = await fetch(`/api/projects/${id}/pages`, {
          headers: { 'Authorization': `Bearer ${user.token}` },
        });
        if (!pagesRes.ok) throw new Error('Failed to fetch project pages.');
        const pagesData = await pagesRes.json();
        setPages(pagesData);
      } catch (err) {
        setError(err.message);
      }
    };

    if (user) {
      fetchProjectData();
    }
  }, [id, user]);

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
  };

  const handleFileUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setError('Please select a file to upload.');
      return;
    }
    setUploading(true);
    setError(null);

    const formData = new FormData();
    formData.append('pageImage', selectedFile);

    try {
      const res = await fetch(`/api/projects/${id}/pages`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${user.token}` },
        body: formData,
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || 'File upload failed');
      }

      const newPage = await res.json();
      setPages([...pages, newPage]);
      setSelectedFile(null); // Clear the file input
      document.getElementById('file-input').value = null;


    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  if (error) return <p style={{ color: 'red' }}>{error}</p>;
  if (!project) return <p>Loading project...</p>;

  return (
    <div>
      <h2>{project.title}</h2>
      <p>Series: {project.series || 'N/A'} | Volume: {project.volume || 'N/A'} | Chapter: {project.chapter || 'N/A'}</p>

      <hr />

      <h3>Upload New Page</h3>
      <form onSubmit={handleFileUpload}>
        <input id="file-input" type="file" onChange={handleFileChange} accept="image/jpeg, image/png" required />
        <button type="submit" disabled={uploading}>
          {uploading ? 'Uploading...' : 'Upload Page'}
        </button>
      </form>

      <hr />

      <h3>Pages</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '10px' }}>
        {pages.length > 0 ? (
          pages.map(page => (
            <div key={page.id} style={{ border: '1px solid #ccc', padding: '5px', textAlign: 'center' }}>
              <img
                src={`/uploads/${page.image_path}`}
                alt={`Page ${page.page_number}`}
                style={{ width: '100%', height: 'auto', marginBottom: '5px' }}
              />
              <p>Page {page.page_number}</p>
            </div>
          ))
        ) : (
          <p>No pages have been uploaded for this project yet.</p>
        )}
      </div>
    </div>
  );
};

export default ProjectPage;
