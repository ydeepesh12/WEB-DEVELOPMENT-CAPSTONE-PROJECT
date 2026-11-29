import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import ProjectCard from '../components/ProjectCard';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default function DashboardPage() {
  const { user } = useAuth();
  const [earnings, setEarnings] = useState(null);
  const [projects, setProjects] = useState([]);
  const [myProposals, setMyProposals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      setLoading(true);
      try {
        const earningsRes = await apiFetch('/reports/earnings');
        setEarnings(earningsRes);

        if (user.role === 'client') {
          const projRes = await apiFetch(`/projects?client=${user._id}`);
          setProjects(projRes.projects);
        } else if (user.role === 'freelancer') {
          const [projRes, propRes] = await Promise.all([
            apiFetch(`/projects?freelancer=${user._id}`),
            apiFetch('/proposals/my'),
          ]);
          setProjects(projRes.projects);
          setMyProposals(propRes.proposals);
        }
      } catch {
        // handled gracefully
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user]);

  if (loading) {
    return (
      <div className="container main-content">
        <div className="card empty-state">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="container main-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome, {user.name}</h1>
          <p className="page-subtitle">
            {user.role === 'client'
              ? 'Manage your posted projects, review proposals, and track completion.'
              : user.role === 'freelancer'
              ? 'Track your proposals, active contracts, and aggregated earnings.'
              : 'Administrator overview.'}
          </p>
        </div>
        {user.role === 'client' && (
          <Link to="/post-project" className="btn btn-primary">
            + Post Project
          </Link>
        )}
        {user.role === 'admin' && (
          <Link to="/admin" className="btn btn-primary">
            Open Admin Panel
          </Link>
        )}
      </div>

      {/* Freelancer Earnings & Stats */}
      {user.role === 'freelancer' && earnings && (
        <>
          <div className="grid-4" style={{ marginBottom: 28 }}>
            <div className="stat-card">
              <div className="stat-label">Total Earnings</div>
              <div className="stat-value" style={{ color: 'var(--success)' }}>
                ${(earnings.totalEarnings || 0).toLocaleString()}
              </div>
              <div className="stat-hint">From completed projects</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Completed Gigs</div>
              <div className="stat-value">{earnings.completedCount || 0}</div>
              <div className="stat-hint">Verified deliveries</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">In Progress Value</div>
              <div className="stat-value" style={{ color: 'var(--info)' }}>
                ${(earnings.inProgressValue || 0).toLocaleString()}
              </div>
              <div className="stat-hint">{earnings.inProgressCount || 0} active contracts</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Proposals Sent</div>
              <div className="stat-value">{myProposals.length}</div>
              <div className="stat-hint">Across marketplace</div>
            </div>
          </div>

          {earnings.monthlyBreakdown?.length > 0 && (
            <div className="card" style={{ marginBottom: 28 }}>
              <h2 className="section-title">Monthly Earnings Report (MongoDB Aggregation)</h2>
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Month</th>
                      <th>Completed Projects</th>
                      <th>Earnings</th>
                    </tr>
                  </thead>
                  <tbody>
                    {earnings.monthlyBreakdown.map((row) => (
                      <tr key={`${row._id.year}-${row._id.month}`}>
                        <td>
                          {MONTHS[(row._id.month || 1) - 1]} {row._id.year}
                        </td>
                        <td>{row.projectsCount}</td>
                        <td style={{ fontWeight: 700, color: 'var(--success)' }}>
                          ${row.earnings.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div style={{ marginBottom: 28 }}>
            <h2 className="section-title">My Assigned Projects</h2>
            {projects.length === 0 ? (
              <div className="card empty-state">
                You have no assigned projects yet.{' '}
                <Link to="/projects" style={{ color: 'var(--primary)', fontWeight: 600 }}>
                  Browse open projects
                </Link>
              </div>
            ) : (
              <div className="grid-2">
                {projects.map((p) => (
                  <ProjectCard key={p._id} project={p} />
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <h2 className="section-title">My Submitted Proposals</h2>
            {myProposals.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No proposals submitted yet.</p>
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Project</th>
                      <th>Your Bid</th>
                      <th>Delivery</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {myProposals.map((prop) => (
                      <tr key={prop._id}>
                        <td>
                          <Link
                            to={`/projects/${prop.project?._id}`}
                            style={{ color: 'var(--primary)', fontWeight: 600 }}
                          >
                            {prop.project?.title || 'Project'}
                          </Link>
                        </td>
                        <td>${prop.bidAmount.toLocaleString()}</td>
                        <td>{prop.deliveryDays} days</td>
                        <td>
                          <span className={`badge badge-${prop.status}`}>{prop.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {/* Client Dashboard */}
      {user.role === 'client' && earnings && (
        <>
          <div className="grid-4" style={{ marginBottom: 28 }}>
            <div className="stat-card">
              <div className="stat-label">Total Spent</div>
              <div className="stat-value" style={{ color: 'var(--primary)' }}>
                ${(earnings.totalSpent || 0).toLocaleString()}
              </div>
              <div className="stat-hint">{earnings.completedCount || 0} completed</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">In Progress</div>
              <div className="stat-value">{earnings.inProgressCount || 0}</div>
              <div className="stat-hint">${(earnings.inProgressBudget || 0).toLocaleString()} committed</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Open Projects</div>
              <div className="stat-value">{earnings.openCount || 0}</div>
              <div className="stat-hint">${(earnings.openBudget || 0).toLocaleString()} budget</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Total Posted</div>
              <div className="stat-value">{projects.length}</div>
              <div className="stat-hint">All statuses</div>
            </div>
          </div>

          <h2 className="section-title">My Posted Projects</h2>
          {projects.length === 0 ? (
            <div className="card empty-state">
              You haven&apos;t posted any projects yet.{' '}
              <Link to="/post-project" style={{ color: 'var(--primary)', fontWeight: 600 }}>
                Post your first project
              </Link>
            </div>
          ) : (
            <div className="grid-2">
              {projects.map((p) => (
                <ProjectCard key={p._id} project={p} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
