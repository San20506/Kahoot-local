const Quiz = require('../../models/Quiz');
const GameSession = require('../../models/GameSession');
const { generateUniquePin } = require('../../utils/generatePin');

/**
 * Create a new game session
 * POST /api/games/create
 */
const createGame = async (req, res, next) => {
    try {
        const { quizId, hostSocketId } = req.body;

        // Check if quiz exists
        const quiz = await Quiz.findById(quizId);
        if (!quiz) {
            const error = new Error('Quiz not found');
            error.statusCode = 404;
            error.code = 'QUIZ_NOT_FOUND';
            return next(error);
        }

        // Validate quiz has questions
        if (!quiz.questions || quiz.questions.length === 0) {
            const error = new Error('Quiz must have at least one question');
            error.statusCode = 400;
            error.code = 'INVALID_QUIZ';
            return next(error);
        }

        // Generate unique PIN
        const gamePin = await generateUniquePin();

        // Create game session
        const gameSession = new GameSession({
            gamePin,
            quizId,
            hostSocketId,
            status: 'lobby',
            players: [],
            currentQuestionIndex: -1
        });

        await gameSession.save();

        res.status(201).json({
            gamePin: gameSession.gamePin,
            quizId: gameSession.quizId,
            status: gameSession.status,
            players: gameSession.players,
            currentQuestionIndex: gameSession.currentQuestionIndex,
            createdAt: gameSession.createdAt
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get game info by PIN
 * GET /api/games/:pin
 */
const getGameByPin = async (req, res, next) => {
    try {
        const gameSession = await GameSession.findOne({ gamePin: req.params.pin })
            .populate('quizId', 'title description')
            .lean();

        if (!gameSession) {
            const error = new Error('Game not found');
            error.statusCode = 404;
            error.code = 'GAME_NOT_FOUND';
            return next(error);
        }

        // Return limited info (don't expose full player list or quiz questions)
        res.json({
            gamePin: gameSession.gamePin,
            quiz: {
                _id: gameSession.quizId._id,
                title: gameSession.quizId.title,
                description: gameSession.quizId.description
            },
            status: gameSession.status,
            playerCount: gameSession.players.length,
            currentQuestionIndex: gameSession.currentQuestionIndex,
            createdAt: gameSession.createdAt
        });
    } catch (error) {
        next(error);
    }
};

/**
 * Get game results
 * GET /api/games/:pin/results
 */
const getGameResults = async (req, res, next) => {
    try {
        const gameSession = await GameSession.findOne({ gamePin: req.params.pin })
            .populate('quizId')
            .lean();

        if (!gameSession) {
            const error = new Error('Game not found');
            error.statusCode = 404;
            error.code = 'GAME_NOT_FOUND';
            return next(error);
        }

        // Check if game is completed
        if (gameSession.status !== 'completed') {
            const error = new Error('Game is not completed yet');
            error.statusCode = 400;
            error.code = 'GAME_NOT_COMPLETED';
            return next(error);
        }

        // Calculate final leaderboard
        const players = gameSession.players.map(player => ({
            nickname: player.nickname,
            score: player.score,
            correctAnswers: player.answers.filter(a => a.isCorrect).length,
            totalAnswers: player.answers.length,
            averageTimePerQuestion: player.answers.length > 0
                ? player.answers.reduce((sum, a) => sum + a.timeSpent, 0) / player.answers.length
                : 0
        }));

        // Sort by score (descending), then by join time (ascending)
        const finalLeaderboard = players
            .sort((a, b) => {
                if (b.score !== a.score) {
                    return b.score - a.score;
                }
                // Find original join order
                const aIndex = gameSession.players.findIndex(p => p.nickname === a.nickname);
                const bIndex = gameSession.players.findIndex(p => p.nickname === b.nickname);
                return aIndex - bIndex;
            })
            .map((player, index) => ({
                ...player,
                rank: index + 1
            }));

        // Calculate question statistics
        const questionStatistics = gameSession.quizId.questions.map((question, qIndex) => {
            const answersForQuestion = gameSession.players.flatMap(p =>
                p.answers.filter(a => a.questionIndex === qIndex)
            );

            const answerDistribution = new Array(question.answers.length).fill(0);
            answersForQuestion.forEach(answer => {
                if (answer.selectedAnswerIndex >= 0 && answer.selectedAnswerIndex < answerDistribution.length) {
                    answerDistribution[answer.selectedAnswerIndex]++;
                }
            });

            const correctAnswerIndex = question.answers.findIndex(a => a.isCorrect);
            const correctCount = answersForQuestion.filter(a => a.isCorrect).length;
            const totalCount = answersForQuestion.length;

            return {
                questionIndex: qIndex,
                questionText: question.questionText,
                correctAnswerIndex,
                answerDistribution,
                averageResponseTime: totalCount > 0
                    ? answersForQuestion.reduce((sum, a) => sum + a.timeSpent, 0) / totalCount
                    : 0,
                correctPercentage: totalCount > 0 ? (correctCount / totalCount) * 100 : 0
            };
        });

        res.json({
            gamePin: gameSession.gamePin,
            quiz: {
                title: gameSession.quizId.title,
                totalQuestions: gameSession.quizId.questions.length
            },
            finalLeaderboard,
            questionStatistics,
            completedAt: gameSession.completedAt
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createGame,
    getGameByPin,
    getGameResults
};
