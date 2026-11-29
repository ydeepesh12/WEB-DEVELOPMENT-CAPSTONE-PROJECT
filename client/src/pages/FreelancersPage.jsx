import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../api/client';
import StarRating from '../components/StarRating';

export default function FreelancersPage() {
  const [freelancers, setFreelancers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/reports/top-freelancers?limit=25')
      .then((data) => setFreelancers(data.topFreelancers))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container main-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Top-Rated Freelancers</h1>
          <p className="page-subtitle">
            Leaderboard powered by MongoDB Aggregation across ratings, completed projects, and earnings.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="card empty-state">Loading leaderboard...</div>
      ) : freelancers.length === 0 ? (
        <div className="card empty-state">No freelancers registered yet.</div>
      ) : (
        <div className="grid-3">
          {freelancers.map((f, index) => (
            <Link key={f._id} to={`/freelancers/${f._id}`} className="card card-hover">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="badge badge-role">Rank #{index + 1}</span>
                <span style={{ fontWeight: 700, color: 'var(--primary)' }}>
                  ${f.profile?.hourlyRate || 0}/hr
                </span>
              </div>

              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginTop: 10 }}>{f.name}</h3>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginTop: 2 }}>
                {f.profile?.title || 'Freelancer'}
              </p>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 10 }}>
                <StarRating rating={f.averageRating} />
                <span style={{ fontSize: '0.85rem', fontWeight: 700 }}>
                  {f.averageRating.toFixed(1)} ({f.reviewCount} reviews)
                </span>
              </div>

              <div className="skills-list" style={{ marginTop: 12 }}>
                {f.profile?.skills?.slice(0, 4).map((s) => (
                  <span key={s} className="skill-chip">
                    {s}
                  </span>
                ))}
              </div>

              <hr className="divider" style={{ margin: '14px 0 10px' }} />

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                <span>{f.completedCount} projects done</span>
                <strong style={{ color: 'var(--success)' }}>${f.totalEarnings.toLocaleString()} earned</strong>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
