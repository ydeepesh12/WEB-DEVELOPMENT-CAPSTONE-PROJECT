import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import StarRating from '../components/StarRating';

export default function ProjectDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [project, setProject] = useState(null);
  const [review, setReview] = useState(null);
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);

  const [proposalForm, setProposalForm] = useState({
    coverLetter: '',
    bidAmount: '',
    deliveryDays: '',
  });
  const [reviewForm, setReviewForm] = useState({
    rating: 5,
    comment: '',
  });
  const [busy, setBusy] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await apiFetch(`/projects/${id}`);
      setProject(data.project);
      setReview(data.review);

      if (user) {
        try {
          const propData = await apiFetch(`/proposals/project/${id}`);
          setProposals(propData.proposals);
        } catch {
          setProposals([]);
        }
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id, user?._id]);

  if (loading) {
    return (
      <div className="container main-content">
        <div className="card empty-state">Loading project details...</div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="container main-content">
        <div className="card empty-state">Project not found.</div>
      </div>
    );
  }

  const isOwner = user && (user._id === project.client?._id || user.role === 'admin');
  const isFreelancer = user?.role === 'freelancer';
  const myProposal = isFreelancer ? proposals[0] : null;

  const handleSubmitProposal = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await apiFetch('/proposals', {
        method: 'POST',
        body: JSON.stringify({
          projectId: project._id,
          coverLetter: proposalForm.coverLetter,
          bidAmount: Number(proposalForm.bidAmount),
          deliveryDays: Number(proposalForm.deliveryDays),
        }),
      });
      showToast('Proposal submitted successfully!');
      setProposalForm({ coverLetter: '', bidAmount: '', deliveryDays: '' });
      await loadData();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleAcceptProposal = async (proposalId) => {
    setBusy(true);
    try {
      await apiFetch(`/proposals/${proposalId}/accept`, { method: 'PATCH' });
      showToast('Proposal accepted! Project is now In Progress.');
      await loadData();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleCompleteProject = async () => {
    setBusy(true);
    try {
      await apiFetch(`/projects/${project._id}/complete`, { method: 'PATCH' });
      showToast('Project marked as completed!');
      await loadData();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteProject = async () => {
    if (!window.confirm('Delete this open project?')) return;
    setBusy(true);
    try {
      await apiFetch(`/projects/${project._id}`, { method: 'DELETE' });
      showToast('Project deleted');
      navigate('/projects');
    } catch (err) {
      showToast(err.message, 'error');
      setBusy(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await apiFetch('/reviews', {
        method: 'POST',
        body: JSON.stringify({
          projectId: project._id,
          rating: reviewForm.rating,
          comment: reviewForm.comment,
        }),
      });
      showToast('Review submitted!');
      await loadData();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container main-content">
      <div style={{ marginBottom: 16 }}>
        <Link to="/projects" style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.9rem' }}>
          ← Back to Projects
        </Link>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <span className={`badge badge-${project.status}`}>
                {project.status.replace('_', ' ')}
              </span>
              <span className="skill-chip">{project.category}</span>
            </div>
            <h1 className="page-title">{project.title}</h1>
            <p className="page-subtitle">
              Posted by <strong>{project.client?.name}</strong> · Due{' '}
              {new Date(project.deadline).toLocaleDateString()} · {project.proposalCount || 0} proposals
            </p>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>
              {project.agreedAmount ? 'AGREED BUDGET' : 'BUDGET'}
            </div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--primary)' }}>
              ${(project.agreedAmount || project.budget).toLocaleString()}
            </div>
          </div>
        </div>

        <hr className="divider" />

        <h3 className="section-title">Project Description</h3>
        <p style={{ whiteSpace: 'pre-line', color: 'var(--text)' }}>{project.description}</p>

        <div style={{ marginTop: 18 }}>
          <h4 style={{ fontSize: '0.88rem', fontWeight: 700, marginBottom: 8 }}>Required Skills</h4>
          <div className="skills-list">
            {project.skills?.map((s) => (
              <span key={s} className="skill-chip">
                {s}
              </span>
            ))}
          </div>
        </div>

        {project.selectedFreelancer && (
          <div
            style={{
              marginTop: 20,
              padding: 14,
              background: 'var(--surface-alt)',
              borderRadius: 'var(--radius-sm)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            <div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                ASSIGNED FREELANCER
              </div>
              <Link
                to={`/freelancers/${project.selectedFreelancer._id}`}
                style={{ fontWeight: 700, color: 'var(--primary)' }}
              >
                {project.selectedFreelancer.name}
              </Link>
              {project.selectedFreelancer.profile?.title && (
                <span style={{ color: 'var(--text-muted)', marginLeft: 8, fontSize: '0.88rem' }}>
                  — {project.selectedFreelancer.profile.title}
                </span>
              )}
            </div>

            {isOwner && project.status === 'in_progress' && (
              <button
                onClick={handleCompleteProject}
                disabled={busy}
                className="btn btn-success"
              >
                Mark Project Completed
              </button>
            )}
          </div>
        )}

        {isOwner && project.status === 'open' && (
          <div style={{ marginTop: 18, display: 'flex', gap: 10 }}>
            <button onClick={handleDeleteProject} disabled={busy} className="btn btn-danger btn-sm">
              Delete Open Project
            </button>
          </div>
        )}
      </div>

      {/* Review Section */}
      {project.status === 'completed' && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h2 className="section-title">Client Review</h2>
          {review ? (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <StarRating rating={review.rating} />
                <strong>{review.rating} / 5</strong>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.86rem' }}>
                  by {review.client?.name}
                </span>
              </div>
              <p>{review.comment}</p>
            </div>
          ) : isOwner ? (
            <form onSubmit={handleSubmitReview}>
              <div className="form-group">
                <label className="form-label">Rating</label>
                <StarRating
                  rating={reviewForm.rating}
                  onChange={(r) => setReviewForm({ ...reviewForm, rating: r })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Review Comment</label>
                <textarea
                  className="form-textarea"
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                  placeholder="Share how the freelancer performed..."
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={busy}>
                Submit Review
              </button>
            </form>
          ) : (
            <p style={{ color: 'var(--text-muted)' }}>No review submitted yet.</p>
          )}
        </div>
      )}

      {/* Freelancer Proposal Submission */}
      {isFreelancer && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h2 className="section-title">Your Proposal</h2>
          {myProposal ? (
            <div style={{ padding: 14, background: 'var(--surface-alt)', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <strong>
                  Bid: ${myProposal.bidAmount.toLocaleString()} · {myProposal.deliveryDays} days
                </strong>
                <span className={`badge badge-${myProposal.status}`}>{myProposal.status}</span>
              </div>
              <p style={{ marginTop: 8, color: 'var(--text-muted)' }}>{myProposal.coverLetter}</p>
            </div>
          ) : project.status === 'open' ? (
            <form onSubmit={handleSubmitProposal}>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Your Bid Amount ($)</label>
                  <input
                    type="number"
                    min="1"
                    className="form-input"
                    value={proposalForm.bidAmount}
                    onChange={(e) => setProposalForm({ ...proposalForm, bidAmount: e.target.value })}
                    placeholder={String(project.budget)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Delivery Time (Days)</label>
                  <input
                    type="number"
                    min="1"
                    className="form-input"
                    value={proposalForm.deliveryDays}
                    onChange={(e) => setProposalForm({ ...proposalForm, deliveryDays: e.target.value })}
                    placeholder="14"
                    required
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Cover Letter</label>
                <textarea
                  className="form-textarea"
                  value={proposalForm.coverLetter}
                  onChange={(e) => setProposalForm({ ...proposalForm, coverLetter: e.target.value })}
                  placeholder="Explain why you're the best fit for this project..."
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={busy}>
                {busy ? 'Submitting...' : 'Submit Proposal (1 per project)'}
              </button>
            </form>
          ) : (
            <p style={{ color: 'var(--text-muted)' }}>This project is no longer accepting proposals.</p>
          )}
        </div>
      )}

      {/* Client Proposals List */}
      {isOwner && (
        <div className="card">
          <h2 className="section-title">Submitted Proposals ({proposals.length})</h2>
          {proposals.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>No proposals received yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {proposals.map((prop) => (
                <div
                  key={prop._id}
                  style={{
                    padding: 16,
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-sm)',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
                    <div>
                      <Link
                        to={`/freelancers/${prop.freelancer?._id}`}
                        style={{ fontWeight: 700, fontSize: '1.02rem', color: 'var(--primary)' }}
                      >
                        {prop.freelancer?.name}
                      </Link>
                      <span style={{ marginLeft: 8, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        {prop.freelancer?.profile?.title || 'Freelancer'}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontWeight: 700 }}>
                        ${prop.bidAmount.toLocaleString()} · {prop.deliveryDays} days
                      </span>
                      <span className={`badge badge-${prop.status}`}>{prop.status}</span>
                    </div>
                  </div>

                  <p style={{ marginTop: 10, fontSize: '0.92rem' }}>{prop.coverLetter}</p>

                  {prop.freelancer?.profile?.skills?.length > 0 && (
                    <div className="skills-list" style={{ marginTop: 10 }}>
                      {prop.freelancer.profile.skills.map((s) => (
                        <span key={s} className="skill-chip">
                          {s}
                        </span>
                      ))}
                    </div>
                  )}

                  {project.status === 'open' && prop.status === 'pending' && (
                    <div style={{ marginTop: 12 }}>
                      <button
                        onClick={() => handleAcceptProposal(prop._id)}
                        disabled={busy}
                        className="btn btn-success btn-sm"
                      >
                        Accept Proposal
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {!user && project.status === 'open' && (
        <div className="card empty-state">
          <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 700 }}>
            Sign in as a freelancer
          </Link>{' '}
          to submit a proposal for this project.
        </div>
      )}
    </div>
  );
}
