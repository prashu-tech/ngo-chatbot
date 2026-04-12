export const validate = (schema, property = 'body') => {
  return (req, res, next) => {
    // Get the data to validate based on property
    const dataToValidate = req[property];

    // Validate using Joi schema
    const { error, value } = schema.validate(dataToValidate, {
      abortEarly: false, // Return all errors, not just the first one
      stripUnknown: true, // Remove unknown keys from validated data
      errors: {
        wrap: {
          label: '' // Don't wrap field names in quotes
        }
      }
    });

    // If validation fails, return error response
    if (error) {
      // Format validation errors
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));

      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors
      });
    }

    // Replace request data with validated and sanitized data
    req[property] = value;

    // Continue to next middleware/controller
    next();
  };
};

/**
 * Shortcut functions for common validation scenarios
 */

// Validate request body
export const validateBody = (schema) => validate(schema, 'body');

// Validate request params
export const validateParams = (schema) => validate(schema, 'params');

// Validate request query
export const validateQuery = (schema) => validate(schema, 'query');
