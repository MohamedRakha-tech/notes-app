const { StatusCodes } = require('http-status-codes');

const validate = (schema, source = 'body') => (req, res, next) => {
  const data =
    source === 'body' ? req.body :
    source === 'query' ? req.query :
    source === 'params' ? req.params :
    req.body;

  const result = schema.safeParse(data);
  if (!result.success) {
    const errors = result.error.flatten().fieldErrors;
    return res.status(StatusCodes.UNPROCESSABLE_ENTITY).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  if (source === 'body') req.body = result.data;
  else if (source === 'query') req.query = result.data;
  else if (source === 'params') req.params = result.data;

  next();
};

module.exports = validate;
