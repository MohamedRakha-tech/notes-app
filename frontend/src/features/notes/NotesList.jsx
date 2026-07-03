import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useNotesQuery, useDeleteNote } from '../../hooks/useNotes';
import { useDebounce } from '../../hooks/useDebounce';
import NoteCard from './NoteCard';
import NoteFormModal from './NoteFormModal';
import NoteDetailModal from './NoteDetailModal';
import Modal from '../../components/Modal/Modal';
import Loader from '../../components/Loader/Loader';
import './Notes.css';

export const NotesList = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // Filter States initialized from URL params if present
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [status, setStatus] = useState(searchParams.get('status') || 'active');
  const [sort, setSort] = useState(searchParams.get('sort') || '-createdAt');
  const [page, setPage] = useState(parseInt(searchParams.get('page')) || 1);
  const limit = 6; // Notes per page

  // Debounced search input
  const debouncedSearch = useDebounce(search, 300);

  // Modal Control States
  const [formOpen, setFormOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedNote, setSelectedNote] = useState(null);
  const [noteToDelete, setNoteToDelete] = useState(null);

  // Mutations & Query
  const deleteMutation = useDeleteNote();
  
  const { data: notesResponse, isLoading, isError, error } = useNotesQuery({
    search: debouncedSearch,
    category: category === 'all' ? '' : category,
    status: status === 'all' ? '' : status,
    sort,
    page,
    limit,
  });

  // Watch query params to handle deep links (like stats clicks or note view clicks)
  useEffect(() => {
    const urlStatus = searchParams.get('status');
    if (urlStatus) setStatus(urlStatus);

    const urlCategory = searchParams.get('category');
    if (urlCategory) setCategory(urlCategory);

    const urlCreate = searchParams.get('create');
    if (urlCreate === 'true') {
      setSelectedNote(null);
      setFormOpen(true);
      // Clean query parameter after trigger
      searchParams.delete('create');
      setSearchParams(searchParams);
    }
  }, [searchParams, setSearchParams]);

  // Handle single note view from query params (e.g. from Dashboard click)
  const allNotes = useMemo(() => notesResponse?.data || [], [notesResponse]);
  useEffect(() => {
    const urlId = searchParams.get('id');
    if (urlId && allNotes.length > 0) {
      const foundNote = allNotes.find((n) => n._id === urlId);
      if (foundNote) {
        setSelectedNote(foundNote);
        setDetailOpen(true);
        searchParams.delete('id');
        setSearchParams(searchParams);
      }
    }
  }, [searchParams, allNotes, setSearchParams]);

  // Pagination meta
  const pagination = notesResponse?.pagination || { page: 1, totalPages: 1, total: 0 };

  const handleCreateClick = () => {
    setSelectedNote(null);
    setFormOpen(true);
  };

  const handleEditClick = (note) => {
    setSelectedNote(note);
    setFormOpen(true);
  };

  const handleViewClick = (note) => {
    setSelectedNote(note);
    setDetailOpen(true);
  };

  const handleDeleteClick = (id) => {
    setNoteToDelete(id);
    setDeleteOpen(true);
  };

  const confirmDelete = () => {
    if (noteToDelete) {
      deleteMutation.mutate(noteToDelete, {
        onSuccess: () => {
          setDeleteOpen(false);
          setNoteToDelete(null);
        },
      });
    }
  };

  // Split into pinned and normal lists (Only show Pinned on first page of Active notes to prevent duplicate listing)
  const pinnedNotesList = allNotes.filter((n) => n.isPinned);
  const normalNotesList = allNotes.filter((n) => !n.isPinned);

  return (
    <div className="workspace-container">
      {/* Search & Actions Bar */}
      <div className="workspace-action-header">
        <div className="search-box-wrapper">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="search-icon">
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.637 10.637z" />
          </svg>
          <input
            type="text"
            className="form-control search-input"
            placeholder="Search notes by title or content..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1); // Reset page on new search
            }}
          />
          {search && (
            <button className="search-clear-btn" onClick={() => setSearch('')}>
              &times;
            </button>
          )}
        </div>
        <button className="btn btn-primary" onClick={handleCreateClick}>
          <span>➕</span> New Note
        </button>
      </div>

      {/* Filters & Sorting Bar */}
      <div className="workspace-filters-bar card">
        <div className="filter-group-select ">
          <label className="filter-label">Category</label>
          <select
            className="form-control filter-select"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">All Categories</option>
            <option value="General">General</option>
            <option value="Personal">Personal</option>
            <option value="Work">Work</option>
            <option value="Study">Study</option>
          </select>
        </div>

        <div className="filter-group-select">
          <label className="filter-label">Status</label>
          <select
            className="form-control filter-select"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="archived">Archived</option>
            <option value="draft">Draft</option>
          </select>
        </div>

        <div className="filter-group-select">
          <label className="filter-label">Sort By</label>
          <select
            className="form-control filter-select"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
          >
            <option value="-createdAt">Newest First</option>
            <option value="createdAt">Oldest First</option>
            <option value="title">Title (A-Z)</option>
            <option value="-title">Title (Z-A)</option>
          </select>
        </div>
      </div>

      {/* Loading & States */}
      {isLoading ? (
        <Loader size="lg" message="Fetching notes..." />
      ) : isError ? (
        <div className="card workspace-error-card">
          <h4>Error Loading Notes</h4>
          <p>{error?.message || 'We could not fetch your notes database.'}</p>
        </div>
      ) : allNotes.length === 0 ? (
        <div className="card empty-workspace-card animate-fade-in">
          <span className="empty-emoji">📂</span>
          <h3>No notes match your filters</h3>
          <p>Try tweaking your filters or create a new note to start building your workspace.</p>
          <button className="btn btn-primary" onClick={handleCreateClick}>
            Create Note
          </button>
        </div>
      ) : (
        <div className="notes-list-sections animate-fade-in">
          {/* Pinned Section */}
          {pinnedNotesList.length > 0 && page === 1 && (
            <div className="notes-section">
              <h3 className="section-title">📌 Pinned Notes ({pinnedNotesList.length})</h3>
              <div className="notes-grid-layout">
                {pinnedNotesList.map((note) => (
                  <NoteCard
                    key={note._id}
                    note={note}
                    onEdit={handleEditClick}
                    onDelete={handleDeleteClick}
                    onView={handleViewClick}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Normal Section */}
          <div className="notes-section">
            <h3 className="section-title">
              {pinnedNotesList.length > 0 && page === 1 ? 'Other Notes' : 'All Notes'} ({pagination.total})
            </h3>
            <div className="notes-grid-layout">
              {normalNotesList.map((note) => (
                <NoteCard
                  key={note._id}
                  note={note}
                  onEdit={handleEditClick}
                  onDelete={handleDeleteClick}
                  onView={handleViewClick}
                />
              ))}
            </div>
          </div>

          {/* Pagination Navigation */}
          {pagination.totalPages > 1 && (
            <div className="pagination-bar">
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                disabled={page === 1}
              >
                &larr; Prev
              </button>
              
              <div className="page-numbers">
                {Array.from({ length: pagination.totalPages }, (_, idx) => idx + 1).map((pNum) => (
                  <button
                    key={pNum}
                    className={`page-num-btn ${page === pNum ? 'active' : ''}`}
                    onClick={() => setPage(pNum)}
                  >
                    {pNum}
                  </button>
                ))}
              </div>

              <button
                className="btn btn-secondary btn-sm"
                onClick={() => setPage((p) => Math.min(p + 1, pagination.totalPages))}
                disabled={page === pagination.totalPages}
              >
                Next &rarr;
              </button>
            </div>
          )}
        </div>
      )}

      {/* Modals & Dialogs */}
      <NoteFormModal isOpen={formOpen} onClose={() => setFormOpen(false)} selectedNote={selectedNote} />
      
      <NoteDetailModal isOpen={detailOpen} onClose={() => setDetailOpen(false)} note={selectedNote} />

      {/* Delete Confirmation Modal */}
      <Modal isOpen={deleteOpen} onClose={() => setDeleteOpen(false)} title="Confirm Deletion" size="sm">
        <div className="delete-confirm-body">
          <p>Are you sure you want to permanently delete this note? This action cannot be undone.</p>
          <div className="modal-footer" style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.5rem' }}>
            <button className="btn btn-secondary" onClick={() => setDeleteOpen(false)} disabled={deleteMutation.isPending}>
              Cancel
            </button>
            <button className="btn btn-danger" onClick={confirmDelete} disabled={deleteMutation.isPending}>
              {deleteMutation.isPending ? <span className="spinner spinner-sm" style={{ borderTopColor: '#fff' }}></span> : 'Delete Note'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default NotesList;
