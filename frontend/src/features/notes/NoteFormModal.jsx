import React, { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { noteSchema } from '../../schemas/note.schema';
import { useCreateNote, useUpdateNote } from '../../hooks/useNotes';
import Modal from '../../components/Modal/Modal';
import Input from '../../components/Input/Input';
import Textarea from '../../components/Textarea/Textarea';
import TagInput from '../../components/Input/TagInput';

export const NoteFormModal = ({ isOpen, onClose, selectedNote }) => {
  const createMutation = useCreateNote();
  const updateMutation = useUpdateNote();
  const isEditMode = !!selectedNote;

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(noteSchema),
    defaultValues: {
      title: '',
      content: '',
      category: 'General',
      tags: [],
      status: 'active',
      isPinned: false,
    },
  });

  // Reset form with selected note data when selectedNote changes or modal opens
  useEffect(() => {
    if (isOpen) {
      if (selectedNote) {
        reset({
          title: selectedNote.title || '',
          content: noteSchema.shape.content.parse(selectedNote.content), // parse or check null
          category: selectedNote.category || 'General',
          tags: selectedNote.tags || [],
          status: selectedNote.status || 'active',
          isPinned: !!selectedNote.isPinned,
        });
      } else {
        reset({
          title: '',
          content: '',
          category: 'General',
          tags: [],
          status: 'active',
          isPinned: false,
        });
      }
    }
  }, [isOpen, selectedNote, reset]);

  const onSubmit = (data) => {
    if (isEditMode) {
      updateMutation.mutate(
        { id: selectedNote._id, data },
        {
          onSuccess: () => {
            onClose();
          },
        }
      );
    } else {
      createMutation.mutate(data, {
        onSuccess: () => {
          onClose();
        },
      });
    }
  };

  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEditMode ? 'Edit Note' : 'Create New Note'} size="md">
      <form onSubmit={handleSubmit(onSubmit)} className="auth-form" style={{ gap: '0.75rem' }}>
        <Input
          label="Note Title"
          type="text"
          placeholder="Enter a descriptive title..."
          error={errors.title}
          {...register('title')}
          disabled={isSubmitting}
        />

        <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label">Category</label>
            <select className="form-control" {...register('category')} disabled={isSubmitting}>
              <option value="General">General</option>
              <option value="Personal">Personal</option>
              <option value="Work">Work</option>
              <option value="Study">Study</option>
            </select>
            {errors.category && <span className="form-error">{errors.category.message}</span>}
          </div>

          <div className="form-group">
            <label className="form-label">Status</label>
            <select className="form-control" {...register('status')} disabled={isSubmitting}>
              <option value="active">Active</option>
              <option value="archived">Archived</option>
              <option value="draft">Draft</option>
            </select>
            {errors.status && <span className="form-error">{errors.status.message}</span>}
          </div>
        </div>

        {/* Controller for TagInput because it is a custom controlled component */}
        <Controller
          name="tags"
          control={control}
          render={({ field }) => (
            <TagInput
              label="Tags"
              tags={field.value}
              onChange={field.onChange}
              placeholder="Type tag and press Enter..."
              disabled={isSubmitting}
            />
          )}
        />

        <Textarea
          label="Content (Supports Markdown)"
          placeholder="Write your note body here... You can use standard Markdown like # Headings, **bold**, *italics*, and lists."
          error={errors.content}
          rows={6}
          {...register('content')}
          disabled={isSubmitting}
        />

        <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.5rem', margin: '0.5rem 0' }}>
          <input
            type="checkbox"
            id="isPinned"
            {...register('isPinned')}
            disabled={isSubmitting}
            style={{ width: '18px', height: '18px', cursor: 'pointer' }}
          />
          <label htmlFor="isPinned" className="form-label" style={{ cursor: 'pointer', margin: 0 }}>
            Pin this note to the top of your workspace
          </label>
        </div>

        <div className="modal-footer" style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" style={{ minWidth: '100px' }} disabled={isSubmitting}>
            {isSubmitting ? <span className="spinner spinner-sm" style={{ borderTopColor: '#fff' }}></span> : isEditMode ? 'Save Changes' : 'Create Note'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default NoteFormModal;
