import { useQuery, useMutation, useQueryClient, keepPreviousData } from '@tanstack/react-query';
import { notesService } from '../services/api';
import { useToast } from '../components/Toast/Toast';

// Fetch paginated & filtered notes
export const useNotesQuery = (params) => {
  return useQuery({
    queryKey: ['notes', params],
    queryFn: () => notesService.getNotes(params),
    placeholderData: keepPreviousData, // TanStack Query v5 standard for pagination transitions
  });
};

// Fetch note stats for dashboard
export const useNoteStatsQuery = () =>
  useQuery({
    queryKey: ['noteStats'],
    queryFn: () => notesService.getNoteStats().then((r) => r.data),
    staleTime: 30_000,
  });

// Fetch single note details
export const useNoteDetail = (id) => {
  return useQuery({
    queryKey: ['note', id],
    queryFn: () => notesService.getNote(id),
    enabled: !!id, // Only run if id is provided
  });
};

// Create a new note
export const useCreateNote = () => {
  const queryClient = useQueryClient();
  const { toastSuccess, toastError } = useToast();

  return useMutation({
    mutationFn: notesService.createNote,
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      queryClient.invalidateQueries({ queryKey: ['noteStats'] });
      toastSuccess(response.message || 'Note created successfully!');
    },
    onError: (error) => {
      toastError(error.message || 'Failed to create note');
    },
  });
};

// Update an existing note (with standard cache invalidation)
export const useUpdateNote = () => {
  const queryClient = useQueryClient();
  const { toastSuccess, toastError } = useToast();

  return useMutation({
    mutationFn: ({ id, data }) => notesService.updateNote(id, data),
    onSuccess: (response, variables) => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      queryClient.invalidateQueries({ queryKey: ['noteStats'] });
      queryClient.invalidateQueries({ queryKey: ['note', variables.id] });
      toastSuccess(response.message || 'Note updated successfully!');
    },
    onError: (error) => {
      toastError(error.message || 'Failed to update note');
    },
  });
};

// Optimistic Mutation: Toggle Pin State
export const useTogglePinNote = () => {
  const queryClient = useQueryClient();
  const { toastError } = useToast();

  return useMutation({
    mutationFn: ({ id, isPinned }) => notesService.updateNote(id, { isPinned }),
    // Optimistically update notes list cache
    onMutate: async ({ id, isPinned }) => {
      // Cancel outgoing queries for notes lists to avoid overwrite
      await queryClient.cancelQueries({ queryKey: ['notes'] });

      // Get current cache queries
      const queryCache = queryClient.getQueryCache().getAll();
      const previousQueries = [];

      // Find all queries matching 'notes' and update their items
      queryCache.forEach((query) => {
        if (query.queryKey[0] === 'notes') {
          const queryKey = query.queryKey;
          const prevData = queryClient.getQueryData(queryKey);
          
          if (prevData?.data) {
            previousQueries.push({ queryKey, prevData });
            
            // Set the optimistic data
            queryClient.setQueryData(queryKey, {
              ...prevData,
              data: prevData.data.map((note) =>
                note._id === id ? { ...note, isPinned } : note
              ),
            });
          }
        }
      });

      // Also update single note detail cache if exists
      const prevDetail = queryClient.getQueryData(['note', id]);
      if (prevDetail?.data) {
        queryClient.setQueryData(['note', id], {
          ...prevDetail,
          data: { ...prevDetail.data, isPinned },
        });
      }

      return { previousQueries, prevDetail, id };
    },
    // If mutation fails, rollback cache
    onError: (err, variables, context) => {
      if (context?.previousQueries) {
        context.previousQueries.forEach(({ queryKey, prevData }) => {
          queryClient.setQueryData(queryKey, prevData);
        });
      }
      if (context?.prevDetail) {
        queryClient.setQueryData(['note', context.id], context.prevDetail);
      }
      toastError(err.message || 'Failed to pin note');
    },
    // Always refetch in background to sync
    onSettled: (data, error, variables) => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      queryClient.invalidateQueries({ queryKey: ['noteStats'] });
      queryClient.invalidateQueries({ queryKey: ['note', variables.id] });
    },
  });
};

// Optimistic Mutation: Toggle Archive Status
export const useToggleArchiveNote = () => {
  const queryClient = useQueryClient();
  const { toastSuccess, toastError } = useToast();

  return useMutation({
    mutationFn: ({ id, status }) => notesService.updateNote(id, { status }),
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: ['notes'] });

      const queryCache = queryClient.getQueryCache().getAll();
      const previousQueries = [];

      queryCache.forEach((query) => {
        if (query.queryKey[0] === 'notes') {
          const queryKey = query.queryKey;
          const prevData = queryClient.getQueryData(queryKey);
          
          if (prevData?.data) {
            previousQueries.push({ queryKey, prevData });
            
            queryClient.setQueryData(queryKey, {
              ...prevData,
              data: prevData.data.map((note) =>
                note._id === id ? { ...note, status } : note
              ),
            });
          }
        }
      });

      const prevDetail = queryClient.getQueryData(['note', id]);
      if (prevDetail?.data) {
        queryClient.setQueryData(['note', id], {
          ...prevDetail,
          data: { ...prevDetail.data, status },
        });
      }

      return { previousQueries, prevDetail, id, status };
    },
    onError: (err, variables, context) => {
      if (context?.previousQueries) {
        context.previousQueries.forEach(({ queryKey, prevData }) => {
          queryClient.setQueryData(queryKey, prevData);
        });
      }
      if (context?.prevDetail) {
        queryClient.setQueryData(['note', context.id], context.prevDetail);
      }
      toastError(err.message || 'Failed to update note status');
    },
    onSettled: (data, error, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      queryClient.invalidateQueries({ queryKey: ['noteStats'] });
      queryClient.invalidateQueries({ queryKey: ['note', variables.id] });
      toastSuccess(`Note successfully ${variables.status === 'archived' ? 'archived' : 'activated'}!`);
    },
  });
};

// Delete note with optimistic feedback
export const useDeleteNote = () => {
  const queryClient = useQueryClient();
  const { toastSuccess, toastError } = useToast();

  return useMutation({
    mutationFn: notesService.deleteNote,
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['notes'] });

      const queryCache = queryClient.getQueryCache().getAll();
      const previousQueries = [];

      queryCache.forEach((query) => {
        if (query.queryKey[0] === 'notes') {
          const queryKey = query.queryKey;
          const prevData = queryClient.getQueryData(queryKey);
          
          if (prevData?.data) {
            previousQueries.push({ queryKey, prevData });
            
            // Filter out the deleted note optimistically
            queryClient.setQueryData(queryKey, {
              ...prevData,
              data: prevData.data.filter((note) => note._id !== id),
            });
          }
        }
      });

      return { previousQueries };
    },
    onError: (err, id, context) => {
      if (context?.previousQueries) {
        context.previousQueries.forEach(({ queryKey, prevData }) => {
          queryClient.setQueryData(queryKey, prevData);
        });
      }
      toastError(err.message || 'Failed to delete note');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      queryClient.invalidateQueries({ queryKey: ['noteStats'] });
      toastSuccess('Note deleted successfully!');
    },
  });
};
