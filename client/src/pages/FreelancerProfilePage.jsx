import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiFetch } from '../api/client';
import StarRating from '../components/StarRating';

export default function FreelancerProfilePage() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch(`/users/freelancers/${id}`)
      .then((res) => setData(res))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="container main-content">
        <div className="card empty-state">Loading freelancer profile...</div>
      </div>
    );
  }

  if (!data?.freelancer) {
    return (
      <div className="container main-content">
        <div className="card empty-state">Freelancer not found.</div>
      </div>
    );
  }

  const { freelancer, reviews, completedProjects } = data;

  return (
    <div className="container main-content">
      <div style={{ marginBottom: 16 }}>
        <Link to="/freelancers" style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.9rem' }}>
          ← Back to Top Freelancers
        </Link>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h1 className="page-title">{freelancer.name}</h1>
            <p className="page-subtitle">
              {freelancer.profile?.title || 'Freelancer'}
              {freelancer.profile?.location ? ` · ${freelancer.profile.location}` : ''}
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10 }}>
              <StarRating rating={freelancer.averageRating} />
              <strong>{freelancer.averageRating.toFixed(1)}</strong>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                ({freelancer.reviewCount} reviews · {freelancer.completedCount} completed projects)
              </span>
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 700 }}>HOURLY RATE</div>
            <div style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--primary)' }}>
              ${freelancer.profile?.hourlyRate || 0}/hr
            </div>
          </div>
        </div>

        <hr className="divider" />

        <h3 className="section-title">About</h3>
        <p>{freelancer.profile?.bio || 'No bio provided yet.'}</p>

        {freelancer.profile?.portfolioUrl && (
          <p style={{ marginTop: 10 }}>
            <strong>Portfolio:</strong>{' '}
            <a
              href={freelancer.profile.portfolioUrl}
              target="_blank"
              rel="noreferrer"
              style={{ color: 'var(--primary)', textDecoration: 'underline' }}
            >
              {freelancer.profile.portfolioUrl}
            </a>
          </p>
        )}

        <div style={{ marginTop: 16 }}>
          <h4 style={{ fontSize: '0.88rem', fontWeight: 700, marginBottom: 8 }}>Skills</h4>
          <div className="skills-list">
            {freelancer.profile?.skills?.length > 0 ? (
              freelancer.profile.skills.map((s) => (
                <span key={s} className="skill-chip">
                  {s}
                </span>
              ))
            ) : (
              <span style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>No skills listed</span>
            )}
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h2 className="section-title">Client Reviews ({reviews.length})</h2>
          {reviews.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No reviews yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {reviews.map((r) => (
                <div key={r._id} style={{ paddingBottom: 12, borderBottom: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong>{r.client?.name}</strong>
                    <StarRating rating={r.rating} />
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 2 }}>
                    Project: {r.project?.title}
                  </div>
                  <p style={{ marginTop: 6, fontSize: '0.9rem' }}>{r.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h2 className="section-title">Completed Projects ({completedProjects.length})</h2>
          {completedProjects.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No completed projects yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {completedProjects.map((p) => (
                <Link
                  key={p._id}
                  to={`/projects/${p._id}`}
                  style={{
                    padding: 12,
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-sm)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600 }}>{p.title}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{p.category}</div>
                  </div>
                  <strong style={{ color: 'var(--success)' }}>
                    ${(p.agreedAmount || p.budget).toLocaleString()}
                  </strong>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
