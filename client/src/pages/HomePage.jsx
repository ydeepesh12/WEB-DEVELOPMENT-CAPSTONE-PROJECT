import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import ProjectCard from '../components/ProjectCard';
import StarRating from '../components/StarRating';

export default function HomePage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [topFreelancers, setTopFreelancers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch('/projects?status=open'),
      apiFetch('/reports/top-freelancers?limit=3'),
    ])
      .then(([projRes, topRes]) => {
        setProjects(projRes.projects.slice(0, 4));
        setTopFreelancers(topRes.topFreelancers);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container main-content">
      <section className="hero">
        <div>
          <h1>Hire top freelance talent or land your next big project.</h1>
          <p>
            GigHub connects clients and freelancers from project posting and proposal bidding
            to milestone completion, verified reviews, and real-time earnings analytics.
          </p>
          <div className="hero-actions">
            <Link to="/projects" className="btn btn-primary" style={{ background: '#fff', color: '#312e81' }}>
              Explore Open Projects
            </Link>
            {user?.role === 'client' ? (
              <Link to="/post-project" className="btn btn-secondary" style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', borderColor: 'rgba(255,255,255,0.28)' }}>
                Post a Project
              </Link>
            ) : !user ? (
              <Link to="/register" className="btn btn-secondary" style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', borderColor: 'rgba(255,255,255,0.28)' }}>
                Create Free Account
              </Link>
            ) : (
              <Link to="/dashboard" className="btn btn-secondary" style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', borderColor: 'rgba(255,255,255,0.28)' }}>
                Go to Dashboard
              </Link>
            )}
          </div>
        </div>
      </section>

      <div style={{ marginBottom: 36 }}>
        <div className="page-header" style={{ marginBottom: 16 }}>
          <div>
            <h2 className="section-title" style={{ marginBottom: 2 }}>Latest Open Projects</h2>
            <p className="page-subtitle">Fresh opportunities ready for your proposal</p>
          </div>
          <Link to="/projects" className="btn btn-secondary btn-sm">
            View All Projects →
          </Link>
        </div>

        {loading ? (
          <div className="card empty-state">Loading projects...</div>
        ) : projects.length === 0 ? (
          <div className="card empty-state">No open projects right now.</div>
        ) : (
          <div className="grid-2">
            {projects.map((p) => (
              <ProjectCard key={p._id} project={p} />
            ))}
          </div>
        )}
      </div>

      <div>
        <div className="page-header" style={{ marginBottom: 16 }}>
          <div>
            <h2 className="section-title" style={{ marginBottom: 2 }}>Top-Rated Freelancers</h2>
            <p className="page-subtitle">Ranked by verified client reviews and completed projects</p>
          </div>
          <Link to="/freelancers" className="btn btn-secondary btn-sm">
            Full Leaderboard →
          </Link>
        </div>

        {topFreelancers.length === 0 ? (
          <div className="card empty-state">No freelancers found.</div>
        ) : (
          <div className="grid-3">
            {topFreelancers.map((f) => (
              <Link key={f._id} to={`/freelancers/${f._id}`} className="card card-hover">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{f.name}</h3>
                  <span style={{ fontWeight: 700, color: 'var(--primary)' }}>
                    ${f.profile?.hourlyRate || 0}/hr
                  </span>
                </div>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  {f.profile?.title || 'Freelancer'}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10 }}>
                  <StarRating rating={f.averageRating} />
                  <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>
                    {f.averageRating.toFixed(1)} ({f.reviewCount})
                  </span>
                </div>
                <div className="skills-list" style={{ marginTop: 12 }}>
                  {f.profile?.skills?.slice(0, 3).map((s) => (
                    <span key={s} className="skill-chip">
                      {s}
                    </span>
                  ))}
                </div>
                <div style={{ marginTop: 12, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  {f.completedCount} completed · ${f.totalEarnings.toLocaleString()} earned
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
