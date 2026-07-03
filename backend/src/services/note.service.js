const { StatusCodes } = require('http-status-codes');
const mongoose = require('mongoose');
const Note = require('../models/Note');
const AppError = require('../utils/AppError');
const APIFeatures = require('../utils/apiFeatures');

const queryNotes = async (userId, queryString) => {
  const countQuery = Note.find({ userId });
  const countFeatures = new APIFeatures(countQuery, queryString).search().filter();
  const total = await Note.countDocuments(countFeatures.query.getFilter());

  const baseQuery = Note.find({ userId });
  const features = new APIFeatures(baseQuery, queryString)
    .search()
    .filter()
    .sort()
    .paginate();

  const notes = await features.query;
  const pagination = features.getPaginationMeta(total);

  return { notes, pagination };
};

const getNoteById = async (noteId, userId) => {
  const note = await Note.findOne({ _id: noteId, userId });
  if (!note) {
    throw new AppError('Note not found', StatusCodes.NOT_FOUND);
  }
  return note;
};

const createNote = async (userId, data) => {
  return Note.create({ ...data, userId });
};

const updateNote = async (noteId, userId, data) => {
  if (Object.keys(data).length === 0) {
    throw new AppError('No fields to update', StatusCodes.BAD_REQUEST);
  }
  const note = await Note.findOneAndUpdate({ _id: noteId, userId }, data, {
    new: true,
    runValidators: true,
  });
  if (!note) {
    throw new AppError('Note not found', StatusCodes.NOT_FOUND);
  }
  return note;
};

const deleteNote = async (noteId, userId) => {
  const note = await Note.findOneAndDelete({ _id: noteId, userId });
  if (!note) {
    throw new AppError('Note not found', StatusCodes.NOT_FOUND);
  }
  return note;
};

const getNoteStats = async (userId) => {
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return { total: 0, pinned: 0, active: 0, archived: 0, draft: 0 };
  }
  const stats = await Note.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        pinned: { $sum: { $cond: ['$isPinned', 1, 0] } },
        active: { $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] } },
        archived: { $sum: { $cond: [{ $eq: ['$status', 'archived'] }, 1, 0] } },
        draft: { $sum: { $cond: [{ $eq: ['$status', 'draft'] }, 1, 0] } },
      },
    },
    {
      $project: { _id: 0, total: 1, pinned: 1, active: 1, archived: 1, draft: 1 },
    },
  ]);

  return stats[0] || { total: 0, pinned: 0, active: 0, archived: 0, draft: 0 };
};

module.exports = { queryNotes, getNoteById, createNote, updateNote, deleteNote, getNoteStats };
