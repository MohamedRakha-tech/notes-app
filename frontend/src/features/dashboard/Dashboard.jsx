import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useNoteStatsQuery, useNotesQuery } from '../../hooks/useNotes';
import Loader from '../../components/Loader/Loader';
import './Dashboard.css';

export const Dashboard = () => {
  const navigate = useNavigate();

  const {
    data: stats,
    isLoading: statsLoading,
    error: statsError,
  } = useNoteStatsQuery();

  const { data: notesResponse, isLoading: notesLoading } = useNotesQuery({
    limit: 4,
  });

  if (statsLoading) {
    return <Loader fullScreen={false} message="Loading dashboard statistics..." />;
  }

  if (statsError) {
    return (
      <div className="dashboard-container">
        <div className="dashboard-welcome">
          <h2>Your Workspace Overview</h2>
          <p className="subtitle" style={{ color: 'var(--danger)' }}>
            Connection Error: Server or Database offline
          </p>
        </div>
        <div
          className="card workspace-error-card animate-fade-in"
          style={{
            padding: '3rem 2rem',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: '0.75rem',
          }}
        >
          <span style={{ fontSize: '3rem' }}>⚠️</span>
          <h4>Cannot Connect to Notes Database</h4>
          <p style={{ maxWidth: '400px' }}>
            We could not reach the backend notes database. Please ensure your
            MongoDB instance is running locally and the backend node server is
            running on Port 3000.
          </p>
        </div>
      </div>
    );
  }

  const { total, pinned, active, archived, draft } = stats;
  const recentNotes = !notesLoading
    ? (notesResponse?.data || []).slice(0, 4)
    : [];

  return (
    <div className="dashboard-container">
      <div className="dashboard-welcome">
        <h2>Your Workspace Overview</h2>
        <p className="subtitle">
          Keep track of your thought processes and archive history
        </p>
      </div>

      <div className="stats-grid">
        <div
          className="card stats-card"
          onClick={() => navigate('/workspace?status=all')}
        >
          <div className="stats-icon icon-total">📝</div>
          <div className="stats-info">
            <span className="stats-count">{total}</span>
            <span className="stats-label">Total Notes</span>
          </div>
        </div>

        <div
          className="card stats-card"
          onClick={() => navigate('/workspace?pinned=true')}
        >
          <div className="stats-icon icon-pinned">📌</div>
          <div className="stats-info">
            <span className="stats-count">{pinned}</span>
            <span className="stats-label">Pinned Notes</span>
          </div>
        </div>

        <div
          className="card stats-card"
          onClick={() => navigate('/workspace?status=active')}
        >
          <div className="stats-icon icon-active">🟢</div>
          <div className="stats-info">
            <span className="stats-count">{active}</span>
            <span className="stats-label">Active Notes</span>
          </div>
        </div>

        <div
          className="card stats-card"
          onClick={() => navigate('/workspace?status=archived')}
        >
          <div className="stats-icon icon-archived">📂</div>
          <div className="stats-info">
            <span className="stats-count">{archived}</span>
            <span className="stats-label">Archived Notes</span>
          </div>
        </div>
      </div>

      <div className="dashboard-content-row">
        <div className="card recent-notes-card">
          <div className="card-header-row">
            <h3>Recent Notes</h3>
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => navigate('/workspace')}
            >
              View Workspace
            </button>
          </div>

          {recentNotes.length === 0 ? (
            <div className="dashboard-empty-state">
              <span className="empty-emoji">✏️</span>
              <h4>No notes found</h4>
              <p>
                Start organizing your workspace by creating your first note.
              </p>
              <button
                className="btn btn-primary"
                onClick={() => navigate('/workspace')}
              >
                Go Create Note
              </button>
            </div>
          ) : (
            <div className="recent-list">
              {recentNotes.map((note) => (
                <div
                  key={note._id}
                  className="recent-item"
                  onClick={() => navigate(`/workspace?id=${note._id}`)}
                >
                  <div className="recent-item-left">
                    <span className="recent-item-pin">
                      {note.isPinned ? '📌' : '📄'}
                    </span>
                    <div className="recent-item-text">
                      <span className="recent-item-title">{note.title}</span>
                      <span className="recent-item-meta">
                        {note.category} •{' '}
                        {new Date(note.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <span className={`badge badge-${note.status}`}>
                    {note.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card workspace-tip-card">
          <h3>Workspace Shortcuts</h3>
          <div className="shortcuts-list">
            <div
              className="shortcut-item"
              onClick={() => navigate('/workspace?create=true')}
            >
              <span className="shortcut-key">➕</span>
              <div className="shortcut-desc">
                <strong>Create Note</strong>
                <span>Add new thoughts instantly</span>
              </div>
            </div>
            <div
              className="shortcut-item"
              onClick={() => navigate('/workspace?status=draft')}
            >
              <span className="shortcut-key">✏️</span>
              <div className="shortcut-desc">
                <strong>Drafts Workspace</strong>
                <span>Work on your pending {draft} drafts</span>
              </div>
            </div>
            <div
              className="shortcut-item"
              onClick={() => navigate('/profile')}
            >
              <span className="shortcut-key">👤</span>
              <div className="shortcut-desc">
                <strong>Account & Settings</strong>
                <span>Change profile avatar and view account info</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
