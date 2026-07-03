import React from 'react';
import Modal from '../../components/Modal/Modal';
import './Notes.css';

// A simple, secure markdown parser for basic formatting
const renderMarkdown = (text) => {
  if (!text) return '';

  // 1. Escape HTML entities to prevent XSS
  let html = String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  // 2. Headings
  html = html.replace(/^### (.*?)$/gm, '<h3>$1</h3>');
  html = html.replace(/^## (.*?)$/gm, '<h2>$1</h2>');
  html = html.replace(/^# (.*?)$/gm, '<h1>$1</h1>');

  // 3. Code Blocks (```code```)
  html = html.replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>');

  // 4. Inline Code (`code`)
  html = html.replace(/`(.*?)`/g, '<code>$1</code>');

  // 5. Bold (**text**)
  html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

  // 6. Italics (*text*)
  html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');

  // 7. Bullet Lists (- item)
  // Wrap list items: this is a simple check that handles list blocks
  html = html.replace(/^\s*-\s+(.*?)$/gm, '<li>$1</li>');

  // 8. Line breaks
  html = html.replace(/\n/g, '<br />');

  // Clean up adjacent break tags inside list structures and code blocks
  html = html.replace(/(<\/li>)<br \/>/g, '$1');
  html = html.replace(/(<\/pre>)<br \/>/g, '$1');
  html = html.replace(/(<\/h[1-3]>)<br \/>/g, '$1');

  return <div dangerouslySetInnerHTML={{ __html: html }} className="markdown-body" />;
};

export const NoteDetailModal = ({ isOpen, onClose, note }) => {
  if (!note) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Note Details" size="lg">
      <div className="note-detail-container">
        <div className="note-detail-meta-row">
          <div className="meta-badge-group">
            <span className={`badge badge-${note.category?.toLowerCase() || 'general'}`}>
              {note.category || 'General'}
            </span>
            <span className={`badge badge-${note.status}`}>
              {note.status}
            </span>
            {note.isPinned && (
              <span className="badge badge-work" style={{ backgroundColor: 'var(--warning-light)', color: 'var(--warning)' }}>
                📌 Pinned
              </span>
            )}
          </div>
          <span className="detail-date">
            Created: {new Date(note.createdAt).toLocaleString()}
          </span>
        </div>

        <h2 className="note-detail-title">{note.title}</h2>

        <div className="note-detail-content">
          {renderMarkdown(note.content)}
        </div>

        {note.tags && note.tags.length > 0 && (
          <div className="note-detail-tags">
            <span className="tags-label">Tags:</span>
            <div className="tags-list">
              {note.tags.map((tag, idx) => (
                <span key={idx} className="note-tag-bubble">#{tag}</span>
              ))}
            </div>
          </div>
        )}

        <div className="detail-footer-meta">
          <span>Last updated: {new Date(note.updatedAt || note.createdAt).toLocaleString()}</span>
        </div>
      </div>
    </Modal>
  );
};

export default NoteDetailModal;
