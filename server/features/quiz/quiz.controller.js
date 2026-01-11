const Quiz = require('../../models/Quiz');
const GameSession = require('../../models/GameSession');

/**
 * Create a new quiz
 * POST /api/quizzes
 */
const createQuiz = async (req, res, next) => {
    try {
        const { title, description, questions, tags } = req.body;

        // Additional validation: ensure each question has exactly one correct answer
        for (const question of questions) {
            const correctCount = question.answers.filter(a => a.isCorrect).length;
            if (correctCount !== 1) {
                const error = new Error('Each question must have exactly one correct answer');
                error.statusCode = 400;
                error.code = 'VALIDATION_ERROR';
                return next(error);
            }
        }

        const quiz = new Quiz({
            title,
            description,
            questions,
            tags
        });

        await quiz.save();

        res.status(201).json(quiz);
    } catch (error) {
        next(error);
    }
};

/**
 * Get all quizzes with pagination and search
 * GET /api/quizzes
 */
const getAllQuizzes = async (req, res, next) => {
    try {
        const {
            limit = 20,
            skip = 0,
            sort = '-createdAt',
            search = ''
        } = req.query;

        const query = {};

        // Add text search if provided
        if (search) {
            query.$text = { $search: search };
        }

        const quizzes = await Quiz.find(query)
            .select('title description questionCount createdAt')
            .sort(sort)
            .limit(parseInt(limit))
            .skip(parseInt(skip))
            .lean();

        const total = await Quiz.countDocuments(query);

        res.json({
            quizzes,
            total,
            limit: parseInt(limit),
            skip: parseInt(skip)
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get quiz by ID
 * GET /api/quizzes/:id
 */
const getQuizById = async (req, res, next) => {
    try {
        const quiz = await Quiz.findById(req.params.id);

        if (!quiz) {
            const error = new Error('Quiz not found');
            error.statusCode = 404;
            error.code = 'NOT_FOUND';
            return next(error);
        }

        res.json(quiz);
    } catch (error) {
        next(error);
    }
};

/**
 * Update quiz
 * PUT /api/quizzes/:id
 */
const updateQuiz = async (req, res, next) => {
    try {
        const { title, description, questions, tags } = req.body;

        // Check if quiz exists
        const quiz = await Quiz.findById(req.params.id);
        if (!quiz) {
            const error = new Error('Quiz not found');
            error.statusCode = 404;
            error.code = 'NOT_FOUND';
            return next(error);
        }

        // Check if quiz is being used in active games
        const activeGame = await GameSession.findOne({
            quizId: req.params.id,
            status: { $in: ['lobby', 'active'] }
        });

        if (activeGame) {
            const error = new Error('Cannot update quiz while it is being used in an active game');
            error.statusCode = 400;
            error.code = 'QUIZ_IN_USE';
            error.details = { gamePin: activeGame.gamePin };
            return next(error);
        }

        // Additional validation: ensure each question has exactly one correct answer
        for (const question of questions) {
            const correctCount = question.answers.filter(a => a.isCorrect).length;
            if (correctCount !== 1) {
                const error = new Error('Each question must have exactly one correct answer');
                error.statusCode = 400;
                error.code = 'VALIDATION_ERROR';
                return next(error);
            }
        }

        // Update quiz
        quiz.title = title;
        quiz.description = description;
        quiz.questions = questions;
        quiz.tags = tags;

        await quiz.save();

        res.json(quiz);
    } catch (error) {
        next(error);
    }
};

/**
 * Delete quiz
 * DELETE /api/quizzes/:id
 */
const deleteQuiz = async (req, res, next) => {
    try {
        // Check if quiz exists
        const quiz = await Quiz.findById(req.params.id);
        if (!quiz) {
            const error = new Error('Quiz not found');
            error.statusCode = 404;
            error.code = 'NOT_FOUND';
            return next(error);
        }

        // Check if quiz is being used in active games
        const activeGames = await GameSession.find({
            quizId: req.params.id,
            status: { $in: ['lobby', 'active'] }
        }).select('gamePin');

        if (activeGames.length > 0) {
            const error = new Error('Cannot delete quiz while it is being used in active games');
            error.statusCode = 400;
            error.code = 'QUIZ_IN_USE';
            error.details = {
                activeGames: activeGames.map(g => g.gamePin)
            };
            return next(error);
        }

        await Quiz.findByIdAndDelete(req.params.id);

        res.json({
            message: 'Quiz deleted successfully',
            deletedId: req.params.id
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createQuiz,
    getAllQuizzes,
    getQuizById,
    updateQuiz,
    deleteQuiz
};
