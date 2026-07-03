const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');
const swaggerDef = require('./swaggerDef');

const specs = swaggerJsdoc({
  definition: swaggerDef,
  apis: ['./src/docs/*.js', './src/config/swaggerDef.js'],
});

module.exports = {
  swaggerServe: swaggerUi.serve,
  swaggerSetup: swaggerUi.setup(specs, {
    customSiteTitle: 'Smart Notes API Docs',
  }),
};
