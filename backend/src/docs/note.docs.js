/**
 * @openapi
 * /notes:
 *   get:
 *     tags: [Notes]
 *     summary: Get all notes for current user
 *     description: Supports search, filter by category/status/tags, sort, and pagination
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *         description: Search in title and content
 *       - in: query
 *         name: category
 *         schema: { type: string }
 *         description: Filter by category
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [active, archived, draft] }
 *         description: Filter by status
 *       - in: query
 *         name: tags
 *         schema: { type: string }
 *         description: Comma-separated tags to filter
 *       - in: query
 *         name: sort
 *         schema: { type: string }
 *         description: Sort fields (e.g. -createdAt,title)
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *         description: Items per page (max 100)
 *     responses:
 *       200:
 *         description: List of notes with pagination meta
 *   post:
 *     tags: [Notes]
 *     summary: Create a new note
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title]
 *             properties:
 *               title: { type: string }
 *               content: { type: string }
 *               category: { type: string }
 *               tags: { type: array, items: { type: string } }
 *               status: { type: string, enum: [active, archived, draft] }
 *               isPinned: { type: boolean }
 *     responses:
 *       201:
 *         description: Note created
 *       422:
 *         description: Validation failed
 *
 * /notes/{id}:
 *   get:
 *     tags: [Notes]
 *     summary: Get a single note by ID
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *         description: Note ID
 *     responses:
 *       200:
 *         description: Note data
 *       404:
 *         description: Note not found
 *   patch:
 *     tags: [Notes]
 *     summary: Update a note
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *         description: Note ID
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title: { type: string }
 *               content: { type: string }
 *               category: { type: string }
 *               tags: { type: array, items: { type: string } }
 *               status: { type: string, enum: [active, archived, draft] }
 *               isPinned: { type: boolean }
 *     responses:
 *       200:
 *         description: Note updated
 *       404:
 *         description: Note not found
 *   delete:
 *     tags: [Notes]
 *     summary: Delete a note
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *         description: Note ID
 *     responses:
 *       200:
 *         description: Note deleted
 *       404:
 *         description: Note not found
 */
