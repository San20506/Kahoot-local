/**
 * Global error handling middleware
 */
const errorHandler = (err, req, res, next) => {
    // Log error in development
    if (process.env.NODE_ENV === 'development') {
        console.error('Error:', err);
    }

    // Default error structure
    const error = {
        message: err.message || 'Internal server error',
        code: err.code || 'INTERNAL_ERROR',
        statusCode: err.statusCode || 500
    };

    // Add details in development
    if (process.env.NODE_ENV === 'development' && err.stack) {
        error.stack = err.stack;
    }

    // Mongoose validation errors
    if (err.name === 'ValidationError') {
        error.message = Object.values(err.errors).map(e => e.message).join(', ');
        error.code = 'VALIDATION_ERROR';
        error.statusCode = 400;
    }

    // Mongoose cast errors (invalid ObjectId)
    if (err.name === 'CastError') {
        error.message = 'Invalid ID format';
        error.code = 'INVALID_ID';
        error.statusCode = 400;
    }

    // Mongoose duplicate key errors
    if (err.code === 11000) {
        const field = Object.keys(err.keyPattern)[0];
        error.message = `${field} already exists`;
        error.code = 'DUPLICATE_KEY';
        error.statusCode = 400;
    }

    res.status(error.statusCode).json({ error });
};

/**
 * 404 Not Found handler
 */
const notFound = (req, res, next) => {
    const error = new Error(`Not found - ${req.originalUrl}`);
    error.statusCode = 404;
    error.code = 'NOT_FOUND';
    next(error);
};

module.exports = { errorHandler, notFound };
