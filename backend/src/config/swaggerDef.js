/**
 * @openapi
 * components:
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: JWT
 */

module.exports = {
  openapi: '3.0.0',
  info: {
    title: 'Smart Notes Workspace API',
    version: '1.0.0',
    description: 'Full Stack Project — Smart Notes Workspace Backend API',
  },
  servers: [
    { url: 'http://localhost:3000/api', description: 'Development server' },
  ],
};
