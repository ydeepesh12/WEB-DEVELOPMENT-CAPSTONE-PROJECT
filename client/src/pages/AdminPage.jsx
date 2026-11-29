import { useEffect, useState } from 'react';
import { apiFetch } from '../api/client';
import { useToast } from '../context/ToastContext';
import StarRating from '../components/StarRating';

export default function AdminPage() {
  const { showToast } = useToast();
  const [overview, setOverview] = useState(null);
  const [topFreelancers, setTopFreelancers] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [overviewRes, topRes, usersRes] = await Promise.all([
        apiFetch('/reports/admin-overview'),
        apiFetch('/reports/top-freelancers?limit=10'),
        apiFetch('/users'),
      ]);
      setOverview(overviewRes);
      setTopFreelancers(topRes.topFreelancers);
      setUsers(usersRes.users);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleToggleActive = async (userId) => {
    try {
      const res = await apiFetch(`/users/${userId}/toggle-active`, { method: 'PATCH' });
      setUsers((prev) => prev.map((u) => (u._id === userId ? res.user : u)));
      showToast(`User ${res.user.isActive ? 'activated' : 'deactivated'}`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) {
    return (
      <div className="container main-content">
        <div className="card empty-state">Loading admin analytics...</div>
      </div>
    );
  }

  const getStatusRow = (status) =>
    overview?.projectsByStatus?.find((s) => s._id === status) || { count: 0, totalValue: 0 };

  const completedStats = getStatusRow('completed');
  const inProgressStats = getStatusRow('in_progress');
  const openStats = getStatusRow('open');

  return (
    <div className="container main-content">
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Analytics & Moderation</h1>
          <p className="page-subtitle">
            Platform-wide MongoDB aggregation reports, top-rated freelancers, and user access control.
          </p>
        </div>
      </div>

      <div className="grid-4" style={{ marginBottom: 28 }}>
        <div className="stat-card">
          <div className="stat-label">Completed Volume</div>
          <div className="stat-value" style={{ color: 'var(--success)' }}>
            ${completedStats.totalValue.toLocaleString()}
          </div>
          <div className="stat-hint">{completedStats.count} completed projects</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">In Progress</div>
          <div className="stat-value" style={{ color: 'var(--info)' }}>
            ${inProgressStats.totalValue.toLocaleString()}
          </div>
          <div className="stat-hint">{inProgressStats.count} active projects</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Open Marketplace</div>
          <div className="stat-value">${openStats.totalValue.toLocaleString()}</div>
          <div className="stat-hint">{openStats.count} open projects</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Total Users</div>
          <div className="stat-value">{users.length}</div>
          <div className="stat-hint">
            {overview?.usersByRole?.map((r) => `${r.count} ${r._id}s`).join(' · ')}
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: 28 }}>
        <div className="card">
          <h2 className="section-title">Top-Rated Freelancers (Aggregation)</h2>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Freelancer</th>
                  <th>Rating</th>
                  <th>Completed</th>
                  <th>Earnings</th>
                </tr>
              </thead>
              <tbody>
                {topFreelancers.map((f) => (
                  <tr key={f._id}>
                    <td>
                      <strong>{f.name}</strong>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {f.profile?.title || 'Freelancer'}
                      </div>
                    </td>
                    <td>
                      <StarRating rating={f.averageRating} />{' '}
                      <span style={{ fontSize: '0.82rem' }}>({f.averageRating.toFixed(1)})</span>
                    </td>
                    <td>{f.completedCount}</td>
                    <td style={{ fontWeight: 700, color: 'var(--success)' }}>
                      ${f.totalEarnings.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <h2 className="section-title">Top Clients by Spend (Aggregation)</h2>
          {overview?.topClients?.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No completed client spend yet.</p>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Client</th>
                    <th>Completed</th>
                    <th>Total Spent</th>
                  </tr>
                </thead>
                <tbody>
                  {overview?.topClients?.map((c) => (
                    <tr key={c._id}>
                      <td>
                        <strong>{c.name}</strong>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{c.email}</div>
                      </td>
                      <td>{c.completedProjects}</td>
                      <td style={{ fontWeight: 700, color: 'var(--primary)' }}>
                        ${c.totalSpent.toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <h2 className="section-title">User Management ({users.length})</h2>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td><strong>{u.name}</strong></td>
                  <td>{u.email}</td>
                  <td>
                    <span className="badge badge-role">{u.role}</span>
                  </td>
                  <td>
                    <span className={`badge ${u.isActive ? 'badge-accepted' : 'badge-rejected'}`}>
                      {u.isActive ? 'Active' : 'Deactivated'}
                    </span>
                  </td>
                  <td>
                    {u.role !== 'admin' && (
                      <button
                        onClick={() => handleToggleActive(u._id)}
                        className={`btn btn-sm ${u.isActive ? 'btn-danger' : 'btn-success'}`}
                      >
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
