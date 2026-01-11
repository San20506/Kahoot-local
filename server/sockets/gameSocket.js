const GameSession = require('../models/GameSession');
const Quiz = require('../models/Quiz');
const { validateNickname, validateGamePin, validateAnswerIndex } = require('../utils/validation');
const { calculateScore } = require('../utils/calculateScore');

/**
 * Setup Socket.io game event handlers
 * @param {SocketIO.Server} io - Socket.io server instance
 */
const setupGameSocket = (io) => {
    const gameNamespace = io.of('/game');

    gameNamespace.on('connection', (socket) => {
        console.log(`Socket connected: ${socket.id}`);

        /**
         * join-game event - Player joins a game
         */
        socket.on('join-game', async ({ gamePin, nickname }, callback) => {
            try {
                // Validate inputs
                if (!validateGamePin(gamePin)) {
                    return callback({ success: false, error: 'Invalid game PIN format' });
                }

                const nicknameValidation = validateNickname(nickname);
                if (!nicknameValidation.valid) {
                    return callback({ success: false, error: nicknameValidation.error });
                }

                // Find game
                const game = await GameSession.findOne({ gamePin });
                if (!game) {
                    return callback({ success: false, error: 'Game not found' });
                }

                // Check game status
                if (game.status === 'completed') {
                    return callback({ success: false, error: 'Game already completed' });
                }

                // Check if nickname is unique
                if (!game.isNicknameUnique(nicknameValidation.sanitized)) {
                    return callback({ success: false, error: 'Nickname already taken' });
                }

                // Check player limit
                const maxPlayers = parseInt(process.env.MAX_PLAYERS_PER_GAME) || 100;
                if (game.players.length >= maxPlayers) {
                    return callback({ success: false, error: 'Game is full' });
                }

                // Add player to game
                game.players.push({
                    socketId: socket.id,
                    nickname: nicknameValidation.sanitized,
                    score: 0,
                    answers: [],
                    joinedAt: new Date()
                });

                await game.save();

                // Join socket room
                socket.join(gamePin);

                // Send success callback
                callback({ success: true });

                // Send game state to joining player
                const quiz = await Quiz.findById(game.quizId).select('_id title').lean();
                socket.emit('game-state', {
                    gamePin: game.gamePin,
                    quiz: {
                        _id: game.quizId,
                        title: quiz.title,
                        totalQuestions: quiz ? (await Quiz.findById(game.quizId).select('questions')).questions.length : 0
                    },
                    players: game.players.map(p => ({
                        socketId: p.socketId,
                        nickname: p.nickname,
                        score: p.score
                    })),
                    status: game.status,
                    currentQuestionIndex: game.currentQuestionIndex,
                    isHost: socket.id === game.hostSocketId
                });

                // Broadcast player-joined to all players in room
                gameNamespace.to(gamePin).emit('player-joined', {
                    socketId: socket.id,
                    nickname: nicknameValidation.sanitized,
                    playerCount: game.players.length
                });

            } catch (error) {
                console.error('join-game error:', error);
                callback({ success: false, error: 'Failed to join game' });
            }
        });

        /**
         * submit-answer event - Player submits an answer
         */
        socket.on('submit-answer', async ({ gamePin, answerIndex, timeSpent }) => {
            try {
                // Find game
                const game = await GameSession.findOne({ gamePin }).populate('quizId');
                if (!game) {
                    return socket.emit('error', {
                        message: 'Game not found',
                        code: 'GAME_NOT_FOUND'
                    });
                }

                // Check game status
                if (game.status !== 'active') {
                    return socket.emit('error', {
                        message: 'Game is not active',
                        code: 'GAME_NOT_ACTIVE'
                    });
                }

                // Find player
                const player = game.findPlayerBySocketId(socket.id);
                if (!player) {
                    return socket.emit('error', {
                        message: 'Player not in game',
                        code: 'PLAYER_NOT_FOUND'
                    });
                }

                // Get current question
                const currentQuestion = game.quizId.questions[game.currentQuestionIndex];
                if (!currentQuestion) {
                    return socket.emit('error', {
                        message: 'Question not found',
                        code: 'QUESTION_NOT_FOUND'
                    });
                }

                // Validate answer index
                if (!validateAnswerIndex(answerIndex, currentQuestion.answers.length - 1)) {
                    return socket.emit('error', {
                        message: 'Invalid answer index',
                        code: 'INVALID_ANSWER'
                    });
                }

                // Check if player already answered this question
                const alreadyAnswered = player.answers.some(
                    a => a.questionIndex === game.currentQuestionIndex
                );
                if (alreadyAnswered) {
                    return socket.emit('error', {
                        message: 'Already answered this question',
                        code: ' ALREADY_ANSWERED'
                    });
                }

                // Validate time spent
                const timeLimitMs = currentQuestion.timeLimit * 1000;
                if (timeSpent > timeLimitMs) {
                    timeSpent = timeLimitMs;
                }

                // Check if answer is correct
                const isCorrect = currentQuestion.answers[answerIndex].isCorrect;

                // Calculate score
                const pointsEarned = calculateScore(
                    isCorrect,
                    timeSpent,
                    currentQuestion.timeLimit,
                    currentQuestion.pointValue
                );

                // Add answer to player
                player.answers.push({
                    questionIndex: game.currentQuestionIndex,
                    selectedAnswerIndex: answerIndex,
                    isCorrect,
                    timeSpent,
                    pointsEarned
                });

                // Update player score
                player.score += pointsEarned;

                await game.save();

                // Send feedback to player
                socket.emit('answer-feedback', {
                    isCorrect,
                    pointsEarned,
                    currentScore: player.score
                });

                // Send to host that player answered
                gameNamespace.to(game.hostSocketId).emit('answer-submitted', {
                    playerSocketId: socket.id,
                    nickname: player.nickname,
                    answerIndex
                });

            } catch (error) {
                console.error('submit-answer error:', error);
                socket.emit('error', {
                    message: 'Failed to submit answer',
                    code: 'SUBMISSION_ERROR'
                });
            }
        });

        /**
         * start-question event - Host starts a question
         */
        socket.on('start-question', async ({ gamePin, questionIndex }) => {
            try {
                // Find game
                const game = await GameSession.findOne({ gamePin }).populate('quizId');
                if (!game) {
                    return socket.emit('error', {
                        message: 'Game not found',
                        code: 'GAME_NOT_FOUND'
                    });
                }

                // Verify host
                if (socket.id !== game.hostSocketId) {
                    return socket.emit('error', {
                        message: 'Only host can start questions',
                        code: 'NOT_HOST'
                    });
                }

                // Validate question index
                if (questionIndex < 0 || questionIndex >= game.quizId.questions.length) {
                    return socket.emit('error', {
                        message: 'Invalid question index',
                        code: 'INVALID_QUESTION_INDEX'
                    });
                }

                // Update game state
                game.currentQuestionIndex = questionIndex;
                game.questionStartTime = new Date();

                if (game.status === 'lobby') {
                    game.status = 'active';
                    game.startedAt = new Date();
                }

                await game.save();

                // Get question data (hide correct answer)
                const question = game.quizId.questions[questionIndex];
                const questionData = {
                    questionIndex,
                    questionText: question.questionText,
                    imageUrl: question.imageUrl || null,
                    answers: question.answers.map(a => ({ text: a.text })),
                    timeLimit: question.timeLimit,
                    pointValue: question.pointValue,
                    startTime: game.questionStartTime.toISOString()
                };

                // Broadcast question to all players
                gameNamespace.to(gamePin).emit('question-start', questionData);

                // Auto-advance after timeLimit (optional - host can manually advance)
                setTimeout(async () => {
                    // Emit to host to show results
                    const updatedGame = await GameSession.findOne({ gamePin });
                    if (updatedGame && updatedGame.currentQuestionIndex === questionIndex) {
                        // This is handled by next-question event from host
                    }
                }, question.timeLimit * 1000);

            } catch (error) {
                console.error('start-question error:', error);
                socket.emit('error', {
                    message: 'Failed to start question',
                    code: 'START_QUESTION_ERROR'
                });
            }
        });

        /**
         * next-question event - Host advances to next question or shows results
         */
        socket.on('next-question', async ({ gamePin }) => {
            try {
                // Find game
                const game = await GameSession.findOne({ gamePin }).populate('quizId');
                if (!game) {
                    return socket.emit('error', {
                        message: 'Game not found',
                        code: 'GAME_NOT_FOUND'
                    });
                }

                // Verify host
                if (socket.id !== game.hostSocketId) {
                    return socket.emit('error', {
                        message: 'Only host can advance questions',
                        code: 'NOT_HOST'
                    });
                }

                // Get current question
                const currentQuestion = game.quizId.questions[game.currentQuestionIndex];
                if (!currentQuestion) {
                    return;
                }

                // Calculate answer statistics
                const answerStats = new Array(currentQuestion.answers.length).fill(0);
                game.players.forEach(player => {
                    const answer = player.answers.find(a => a.questionIndex === game.currentQuestionIndex);
                    if (answer) {
                        answerStats[answer.selectedAnswerIndex]++;
                    }
                });

                const correctAnswerIndex = currentQuestion.answers.findIndex(a => a.isCorrect);

                const answerStatistics = currentQuestion.answers.map((answer, index) => ({
                    answerIndex: index,
                    answerText: answer.text,
                    count: answerStats[index],
                    percentage: game.players.length > 0
                        ? (answerStats[index] / game.players.length) * 100
                        : 0
                }));

                // Get leaderboard (top 5)
                const leaderboard = game.getLeaderboard(5);

                // Broadcast question results
                gameNamespace.to(gamePin).emit('question-results', {
                    questionIndex: game.currentQuestionIndex,
                    correctAnswerIndex,
                    answerStatistics,
                    topPlayers: leaderboard
                });

                // Check if there are more questions
                const nextQuestionIndex = game.currentQuestionIndex + 1;
                if (nextQuestionIndex < game.quizId.questions.length) {
                    // Host will manually trigger start-question for next
                } else {
                    // No more questions - end game automatically
                    setTimeout(() => {
                        socket.emit('all-questions-completed', {});
                    }, 3000);
                }

            } catch (error) {
                console.error('next-question error:', error);
                socket.emit('error', {
                    message: 'Failed to advance question',
                    code: 'NEXT_QUESTION_ERROR'
                });
            }
        });

        /**
         * end-game event - Host ends the game
         */
        socket.on('end-game', async ({ gamePin }) => {
            try {
                // Find game
                const game = await GameSession.findOne({ gamePin });
                if (!game) {
                    return socket.emit('error', {
                        message: 'Game not found',
                        code: 'GAME_NOT_FOUND'
                    });
                }

                // Verify host
                if (socket.id !== game.hostSocketId) {
                    return socket.emit('error', {
                        message: 'Only host can end game',
                        code: 'NOT_HOST'
                    });
                }

                // Update game status
                game.status = 'completed';
                game.completedAt = new Date();
                await game.save();

                // Get final leaderboard
                const finalLeaderboard = game.getLeaderboard().map(player => {
                    const fullPlayer = game.players.find(p => p.nickname === player.nickname);
                    const totalTime = fullPlayer.answers.reduce((sum, a) => sum + a.timeSpent, 0);
                    return {
                        ...player,
                        averageTime: fullPlayer.answers.length > 0 ? totalTime / fullPlayer.answers.length : 0
                    };
                });

                const podium = finalLeaderboard.slice(0, 3);

                // Broadcast game end
                gameNamespace.to(gamePin).emit('game-ended', {
                    finalLeaderboard,
                    podium,
                    gamePin,
                    completedAt: game.completedAt.toISOString()
                });

            } catch (error) {
                console.error('end-game error:', error);
                socket.emit('error', {
                    message: 'Failed to end game',
                    code: 'END_GAME_ERROR'
                });
            }
        });

        /**
         * rejoin-game event - Player reconnects to game
         */
        socket.on('rejoin-game', async ({ gamePin, nickname }, callback) => {
            try {
                // Validate inputs
                if (!validateGamePin(gamePin)) {
                    return callback({ success: false, error: 'Invalid game PIN format' });
                }

                // Find game
                const game = await GameSession.findOne({ gamePin }).populate('quizId');
                if (!game) {
                    return callback({ success: false, error: 'Game not found' });
                }

                // Check if game is still active
                if (game.status === 'completed') {
                    return callback({ success: false, error: 'Game already completed' });
                }

                // Find player by nickname
                const player = game.findPlayerByNickname(nickname);
                if (!player) {
                    return callback({ success: false, error: 'Player not found in game' });
                }

                // Update socket ID
                player.socketId = socket.id;
                await game.save();

                // Rejoin room
                socket.join(gamePin);

                // Send success callback
                callback({ success: true });

                // Send current game state
                const quiz = await Quiz.findById(game.quizId).select('_id title questions').lean();
                socket.emit('game-state', {
                    gamePin: game.gamePin,
                    quiz: {
                        _id: game.quizId,
                        title: quiz.title,
                        totalQuestions: quiz.questions.length
                    },
                    players: game.players.map(p => ({
                        socketId: p.socketId,
                        nickname: p.nickname,
                        score: p.score
                    })),
                    status: game.status,
                    currentQuestionIndex: game.currentQuestionIndex,
                    isHost: socket.id === game.hostSocketId
                });

                // Broadcast player rejoined
                gameNamespace.to(gamePin).emit('player-rejoined', {
                    socketId: socket.id,
                    nickname: player.nickname
                });

            } catch (error) {
                console.error('rejoin-game error:', error);
                callback({ success: false, error: 'Failed to rejoin game' });
            }
        });

        /**
         * disconnect event - Handle player/host disconnection
         */
        socket.on('disconnect', async () => {
            try {
                console.log(`Socket disconnected: ${socket.id}`);

                // Find all games where this socket is a player or host
                const games = await GameSession.find({
                    $or: [
                        { 'players.socketId': socket.id },
                        { hostSocketId: socket.id }
                    ],
                    status: { $in: ['lobby', 'active'] }
                });

                for (const game of games) {
                    // If host disconnected
                    if (game.hostSocketId === socket.id) {
                        // Optionally end game or allow continuation
                        console.log(`Host disconnected from game ${game.gamePin}`);
                        // For now, just notify - game can continue
                    }

                    // If player disconnected
                    const player = game.findPlayerBySocketId(socket.id);
                    if (player) {
                        // Don't remove player - allow rejoin
                        // Just broadcast that they left
                        gameNamespace.to(game.gamePin).emit('player-left', {
                            socketId: socket.id,
                            nickname: player.nickname,
                            playerCount: game.players.length
                        });
                    }
                }

            } catch (error) {
                console.error('disconnect error:', error);
            }
        });
    });
};

module.exports = { setupGameSocket };
