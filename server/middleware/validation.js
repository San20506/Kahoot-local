const { body, param, query, validationResult } = require('express-validator');

/**
 * Validation middleware for quiz creation/update
 */
const validateQuiz = [
    body('title')
        .trim()
        .notEmpty().withMessage('Title is required')
        .isLength({ min: 1, max: 100 }).withMessage('Title must be 1-100 characters'),

    body('description')
        .optional()
        .trim()
        .isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters'),

    body('questions')
        .isArray({ min: 1, max: 50 }).withMessage('Quiz must have 1-50 questions'),

    body('questions.*.questionText')
        .trim()
        .notEmpty().withMessage('Question text is required')
        .isLength({ min: 1, max: 200 }).withMessage('Question text must be 1-200 characters'),

    body('questions.*.timeLimit')
        .isInt({ min: 5, max: 120 }).withMessage('Time limit must be 5-120 seconds'),

    body('questions.*.pointValue')
        .isInt({ min: 100, max: 2000 }).withMessage('Point value must be 100-2000'),

    body('questions.*.answers')
        .isArray({ min: 2, max: 4 }).withMessage('Each question must have 2-4 answers'),

    body('questions.*.answers.*.text')
        .trim()
        .notEmpty().withMessage('Answer text is required')
        .isLength({ min: 1, max: 75 }).withMessage('Answer text must be 1-75 characters'),

    body('questions.*.answers.*.isCorrect')
        .isBoolean().withMessage('isCorrect must be a boolean'),
];

/**
 * Validation middleware for game creation
 */
const validateGameCreation = [
    body('quizId')
        .notEmpty().withMessage('Quiz ID is required')
        .isMongoId().withMessage('Invalid Quiz ID format'),

    body('hostSocketId')
        .notEmpty().withMessage('Host socket ID is required')
        .isString().withMessage('Host socket ID must be a string'),
];

/**
 * Validation middleware for MongoDB ObjectId params
 */
const validateObjectId = [
    param('id')
        .isMongoId().withMessage('Invalid ID format'),
];

/**
 * Validation middleware for game PIN params
 */
const validateGamePinParam = [
    param('pin')
        .matches(/^\d{6}$/).withMessage('Game PIN must be exactly 6 digits'),
];

/**
 * Validation middleware for quiz query params
 */
const validateQuizQuery = [
    query('limit')
        .optional()
        .isInt({ min: 1, max: 100 }).withMessage('Limit must be 1-100'),

    query('skip')
        .optional()
        .isInt({ min: 0 }).withMessage('Skip must be >= 0'),

    query('sort')
        .optional()
        .isIn(['createdAt', '-createdAt']).withMessage('Sort must be createdAt or -createdAt'),
];

/**
 * Handle validation results
 */
const handleValidationErrors = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        const error = new Error('Validation failed');
        error.statusCode = 400;
        error.code = 'VALIDATION_ERROR';
        error.details = errors.array();
        return next(error);
    }

    next();
};

module.exports = {
    validateQuiz,
    validateGameCreation,
    validateObjectId,
    validateGamePinParam,
    validateQuizQuery,
    handleValidationErrors
};
