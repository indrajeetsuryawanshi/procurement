// middleware/validate.js
import createHttpError from 'http-errors';

export const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, { abortEarly: false });

    if (error) {
      const messages = error.details.map(d => {
        if (d.type === 'any.required') {
          return `Field "${d.context.label}" is required`;
        }
        return d.message;
      });
      return next(createHttpError(400, messages.join(', ')));
    }

    req.body = value;
    next();
  };
};
