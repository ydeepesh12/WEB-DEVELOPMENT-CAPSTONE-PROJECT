import { Link } from 'react-router-dom';

export default function ProjectCard({ project }) {
  const statusLabel = project.status.replace('_', ' ');
  const deadlineStr = new Date(project.deadline).toLocaleDateString();

  return (
    <Link to={`/projects/${project._id}`} className="card card-hover" style={{ display: 'block' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
        <span className={`badge badge-${project.status}`}>{statusLabel}</span>
        <span style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--primary)' }}>
          ${(project.agreedAmount || project.budget).toLocaleString()}
        </span>
      </div>

      <h3 style={{ fontSize: '1.08rem', fontWeight: 700, marginTop: 10 }}>{project.title}</h3>
      <p
        style={{
          color: 'var(--text-muted)',
          fontSize: '0.88rem',
          marginTop: 6,
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}
      >
        {project.description}
      </p>

      <div className="skills-list" style={{ marginTop: 12 }}>
        {project.skills?.slice(0, 4).map((skill) => (
          <span key={skill} className="skill-chip">
            {skill}
          </span>
        ))}
      </div>

      <hr className="divider" style={{ margin: '14px 0 10px' }} />

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '0.82rem',
          color: 'var(--text-muted)',
        }}
      >
        <span>By {project.client?.name || 'Client'}</span>
        <span>
          {project.proposalCount ?? 0} proposals · Due {deadlineStr}
        </span>
      </div>
    </Link>
  );
}
