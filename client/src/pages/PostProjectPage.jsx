import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '../api/client';
import { useToast } from '../context/ToastContext';

export default function PostProjectPage() {
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    category: 'Web Development',
    budget: '',
    skills: '',
    deadline: '',
    description: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const data = await apiFetch('/projects', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          budget: Number(form.budget),
          skills: form.skills
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
        }),
      });
      showToast('Project posted successfully!');
      navigate(`/projects/${data.project._id}`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container main-content">
      <div style={{ maxWidth: 700, margin: '0 auto' }} className="card">
        <h1 className="page-title">Post a New Project</h1>
        <p className="page-subtitle" style={{ marginBottom: 22 }}>
          Define your scope, budget, required skills, and deadline to receive freelancer proposals.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Project Title</label>
            <input
              type="text"
              className="form-input"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Build a MERN Stack Inventory Portal"
              required
            />
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                className="form-select"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                <option value="Web Development">Web Development</option>
                <option value="Backend & API">Backend & API</option>
                <option value="UI/UX & Frontend">UI/UX & Frontend</option>
                <option value="Mobile Development">Mobile Development</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Budget ($ USD)</label>
              <input
                type="number"
                min="1"
                className="form-input"
                value={form.budget}
                onChange={(e) => setForm({ ...form, budget: e.target.value })}
                placeholder="1500"
                required
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Required Skills (comma-separated)</label>
              <input
                type="text"
                className="form-input"
                value={form.skills}
                onChange={(e) => setForm({ ...form, skills: e.target.value })}
                placeholder="React, Node.js, MongoDB, Express"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Deadline</label>
              <input
                type="date"
                className="form-input"
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              className="form-textarea"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe deliverables, technical requirements, and expectations..."
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Publishing...' : 'Publish Project'}
          </button>
        </form>
      </div>
    </div>
  );
}
