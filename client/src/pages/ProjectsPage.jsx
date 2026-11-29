import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import ProjectCard from '../components/ProjectCard';

export default function ProjectsPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    category: 'all',
  });

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.search) params.set('search', filters.search);
      if (filters.status) params.set('status', filters.status);
      if (filters.category && filters.category !== 'all') params.set('category', filters.category);

      const data = await apiFetch(`/projects?${params.toString()}`);
      setProjects(data.projects);
    } catch {
      setProjects([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, [filters.status, filters.category]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchProjects();
  };

  return (
    <div className="container main-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Browse Projects</h1>
          <p className="page-subtitle">Filter by status, category, or skills to find the right match.</p>
        </div>
        {user?.role === 'client' && (
          <Link to="/post-project" className="btn btn-primary">
            + Post a Project
          </Link>
        )}
      </div>

      <form onSubmit={handleSearchSubmit} className="filter-bar">
        <input
          type="text"
          className="form-input"
          placeholder="Search title, description, or skill (e.g. React)..."
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
        />
        <select
          className="form-select"
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
        >
          <option value="">All Statuses</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
        </select>
        <select
          className="form-select"
          value={filters.category}
          onChange={(e) => setFilters({ ...filters, category: e.target.value })}
        >
          <option value="all">All Categories</option>
          <option value="Web Development">Web Development</option>
          <option value="Backend & API">Backend & API</option>
          <option value="UI/UX & Frontend">UI/UX & Frontend</option>
          <option value="Mobile Development">Mobile Development</option>
        </select>
        <button type="submit" className="btn btn-primary">
          Search
        </button>
      </form>

      {loading ? (
        <div className="card empty-state">Loading projects...</div>
      ) : projects.length === 0 ? (
        <div className="card empty-state">No projects matched your filters.</div>
      ) : (
        <div className="grid-2">
          {projects.map((p) => (
            <ProjectCard key={p._id} project={p} />
          ))}
        </div>
      )}
    </div>
  );
}
