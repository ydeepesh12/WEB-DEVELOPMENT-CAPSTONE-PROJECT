import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    name: user?.name || '',
    title: user?.profile?.title || '',
    bio: user?.profile?.bio || '',
    skills: (user?.profile?.skills || []).join(', '),
    hourlyRate: user?.profile?.hourlyRate || 0,
    portfolioUrl: user?.profile?.portfolioUrl || '',
    location: user?.profile?.location || '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({
        name: form.name,
        profile: {
          title: form.title,
          bio: form.bio,
          skills: form.skills
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          hourlyRate: Number(form.hourlyRate) || 0,
          portfolioUrl: form.portfolioUrl,
          location: form.location,
        },
      });
      showToast('Profile updated!');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container main-content">
      <div style={{ maxWidth: 680, margin: '0 auto' }} className="card">
        <h1 className="page-title">Your Profile</h1>
        <p className="page-subtitle" style={{ marginBottom: 22 }}>
          Keep your skills, rate, and bio up to date so clients and freelancers know who you are.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="form-input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Professional Title</label>
              <input
                type="text"
                className="form-input"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Full-Stack MERN Developer"
              />
            </div>
          </div>

          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Location</label>
              <input
                type="text"
                className="form-input"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="e.g. Bengaluru, India"
              />
            </div>

            {user?.role === 'freelancer' && (
              <div className="form-group">
                <label className="form-label">Hourly Rate ($ USD)</label>
                <input
                  type="number"
                  min="0"
                  className="form-input"
                  value={form.hourlyRate}
                  onChange={(e) => setForm({ ...form, hourlyRate: e.target.value })}
                />
              </div>
            )}
          </div>

          {user?.role === 'freelancer' && (
            <>
              <div className="form-group">
                <label className="form-label">Skills (comma-separated)</label>
                <input
                  type="text"
                  className="form-input"
                  value={form.skills}
                  onChange={(e) => setForm({ ...form, skills: e.target.value })}
                  placeholder="React, Node.js, Express, MongoDB"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Portfolio URL</label>
                <input
                  type="url"
                  className="form-input"
                  value={form.portfolioUrl}
                  onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })}
                  placeholder="https://yourportfolio.dev"
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label className="form-label">Bio</label>
            <textarea
              className="form-textarea"
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              placeholder="Tell others about your experience..."
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      </div>
    </div>
  );
}
