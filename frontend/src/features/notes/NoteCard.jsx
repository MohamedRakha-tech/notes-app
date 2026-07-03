import React from 'react';
import { useTogglePinNote, useToggleArchiveNote } from '../../hooks/useNotes';
import './Notes.css';

export const NoteCard = ({ note, onEdit, onDelete, onView }) => {
  const { mutate: togglePin } = useTogglePinNote();
  const { mutate: toggleArchive } = useToggleArchiveNote();

  const handlePinClick = (e) => {
    e.stopPropagation(); // Avoid triggering card view modal
    togglePin({ id: note._id, isPinned: !note.isPinned });
  };

  const handleArchiveClick = (e) => {
    e.stopPropagation();
    const nextStatus = note.status === 'archived' ? 'active' : 'archived';
    toggleArchive({ id: note._id, status: nextStatus });
  };

  const truncateContent = (text, maxLength = 160) => {
    if (!text) return '';
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  };

  // Convert categories to lowercase class modifiers
  const getCategoryClass = (cat) => {
    if (!cat) return 'badge-general';
    return `badge-${cat.toLowerCase()}`;
  };

  return (
    <div className={`card card-hover note-card ${note.isPinned ? 'note-pinned' : ''}`} onClick={() => onView(note)}>
      <div className="note-card-header">
        <span className={`badge ${getCategoryClass(note.category)}`}>{note.category || 'General'}</span>
        <div className="note-card-actions">
          {/* Pin Button */}
          <button
            className={`note-action-btn pin-btn ${note.isPinned ? 'active' : ''}`}
            onClick={handlePinClick}
            title={note.isPinned ? 'Unpin note' : 'Pin note'}
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill={note.isPinned ? 'currentColor' : 'none'} viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="icon-sm">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0111.186 0z" />
            </svg>
          </button>
          
          {/* Archive Button */}
          <button
            className={`note-action-btn archive-btn ${note.status === 'archived' ? 'active' : ''}`}
            onClick={handleArchiveClick}
            title={note.status === 'archived' ? 'Unarchive note' : 'Archive note'}
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="icon-sm">
              <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
            </svg>
          </button>
        </div>
      </div>

      <h4 className="note-card-title">{note.title}</h4>
      <p className="note-card-excerpt">{truncateContent(note.content)}</p>

      {note.tags && note.tags.length > 0 && (
        <div className="note-card-tags">
          {note.tags.map((tag, idx) => (
            <span key={idx} className="note-tag-bubble">#{tag}</span>
          ))}
        </div>
      )}

      <div className="note-card-footer">
        <span className="note-date">{new Date(note.createdAt).toLocaleDateString()}</span>
        <div className="note-card-footer-btns">
          {/* Edit Button */}
          <button
            className="note-footer-action-btn edit-footer-btn"
            onClick={(e) => {
              e.stopPropagation();
              onEdit(note);
            }}
            title="Edit note"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="icon-xs">
              <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" />
            </svg>
          </button>

          {/* Delete Button */}
          <button
            className="note-footer-action-btn delete-footer-btn"
            onClick={(e) => {
              e.stopPropagation();
              onDelete(note._id);
            }}
            title="Delete note"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="icon-xs">
              <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default NoteCard;
