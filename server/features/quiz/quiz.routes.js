const express = require('express');
const router = express.Router();
const {
    createQuiz,
    getAllQuizzes,
    getQuizById,
    updateQuiz,
    deleteQuiz
} = require('./quiz.controller');
const {
    validateQuiz,
    validateObjectId,
    validateQuizQuery,
    handleValidationErrors
} = require('../../middleware/validation');

// Create quiz
router.post('/',
    validateQuiz,
    handleValidationErrors,
    createQuiz
);

// Get all quizzes
router.get('/',
    validateQuizQuery,
    handleValidationErrors,
    getAllQuizzes
);

// Get quiz by ID
router.get('/:id',
    validateObjectId,
    handleValidationErrors,
    getQuizById
);

// Update quiz
router.put('/:id',
    validateObjectId,
    validateQuiz,
    handleValidationErrors,
    updateQuiz
);

// Delete quiz
router.delete('/:id',
    validateObjectId,
    handleValidationErrors,
    deleteQuiz
);

module.exports = router;
