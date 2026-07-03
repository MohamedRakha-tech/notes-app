const express = require('express');
const router = express.Router();
const noteController = require('../controllers/note.controller');
const validate = require('../middlewares/validate.middleware');
const authenticate = require('../middlewares/auth.middleware');
const { createNoteSchema, updateNoteSchema, noteQuerySchema } = require('../validators/note.validator');

router.get('/stats', authenticate, noteController.getStats);
router.get('/', authenticate, validate(noteQuerySchema, 'query'), noteController.getNotes);
router.get('/:id', authenticate, noteController.getNote);
router.post('/', authenticate, validate(createNoteSchema), noteController.createNote);
router.patch('/:id', authenticate, validate(updateNoteSchema), noteController.updateNote);
router.delete('/:id', authenticate, noteController.deleteNote);

module.exports = router;
