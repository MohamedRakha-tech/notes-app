const { StatusCodes } = require('http-status-codes');
const noteService = require('../services/note.service');

const getNotes = async (req, res) => {
  const { notes, pagination } = await noteService.queryNotes(req.user._id, req.query);
  res.status(StatusCodes.OK).json({ success: true, data: notes, pagination });
};

const getNote = async (req, res) => {
  const note = await noteService.getNoteById(req.params.id, req.user._id);
  res.status(StatusCodes.OK).json({ success: true, data: note });
};

const createNote = async (req, res) => {
  const note = await noteService.createNote(req.user._id, req.body);
  res.status(StatusCodes.CREATED).json({ success: true, message: 'Note created', data: note });
};

const updateNote = async (req, res) => {
  const note = await noteService.updateNote(req.params.id, req.user._id, req.body);
  res.status(StatusCodes.OK).json({ success: true, message: 'Note updated', data: note });
};

const deleteNote = async (req, res) => {
  await noteService.deleteNote(req.params.id, req.user._id);
  res.status(StatusCodes.OK).json({ success: true, message: 'Note deleted' });
};

const getStats = async (req, res) => {
  const stats = await noteService.getNoteStats(req.user._id);
  res.status(StatusCodes.OK).json({ success: true, data: stats });
};

module.exports = { getNotes, getNote, createNote, updateNote, deleteNote, getStats };
