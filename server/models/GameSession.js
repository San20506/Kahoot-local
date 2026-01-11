const mongoose = require('mongoose');

const playerAnswerSchema = new mongoose.Schema({
    questionIndex: {
        type: Number,
        required: true
    },
    selectedAnswerIndex: {
        type: Number,
        required: true
    },
    isCorrect: {
        type: Boolean,
        required: true
    },
    timeSpent: {
        type: Number,
        required: true
    },
    pointsEarned: {
        type: Number,
        default: 0
    }
}, { _id: false });

const playerSchema = new mongoose.Schema({
    socketId: {
        type: String,
        required: true
    },
    nickname: {
        type: String,
        required: [true, 'Nickname is required'],
        trim: true,
        minlength: [3, 'Nickname must be at least 3 characters'],
        maxlength: [20, 'Nickname cannot exceed 20 characters']
    },
    score: {
        type: Number,
        default: 0
    },
    answers: {
        type: [playerAnswerSchema],
        default: []
    },
    joinedAt: {
        type: Date,
        default: Date.now
    }
}, { _id: false });

const gameSessionSchema = new mongoose.Schema({
    gamePin: {
        type: String,
        required: [true, 'Game PIN is required'],
        unique: true,
        match: [/^\d{6}$/, 'Game PIN must be exactly 6 digits']
    },
    quizId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Quiz',
        required: [true, 'Quiz ID is required']
    },
    hostSocketId: {
        type: String,
        required: [true, 'Host socket ID is required']
    },
    status: {
        type: String,
        enum: ['lobby', 'active', 'completed'],
        default: 'lobby'
    },
    players: {
        type: [playerSchema],
        default: [],
        validate: {
            validator: function (players) {
                // Check max players limit
                const maxPlayers = process.env.MAX_PLAYERS_PER_GAME || 100;
                return players.length <= maxPlayers;
            },
            message: 'Game has reached maximum player capacity'
        }
    },
    currentQuestionIndex: {
        type: Number,
        default: -1
    },
    questionStartTime: {
        type: Date,
        default: null
    },
    startedAt: {
        type: Date,
        default: null
    },
    completedAt: {
        type: Date,
        default: null
    }
}, {
    timestamps: true
});

// Indexes for performance
gameSessionSchema.index({ gamePin: 1, status: 1 });
gameSessionSchema.index({ 'players.socketId': 1 });
gameSessionSchema.index({ status: 1, createdAt: -1 });

// Method to check if nickname is unique within game
gameSessionSchema.methods.isNicknameUnique = function (nickname) {
    return !this.players.some(
        player => player.nickname.toLowerCase() === nickname.toLowerCase()
    );
};

// Method to find player by socket ID
gameSessionSchema.methods.findPlayerBySocketId = function (socketId) {
    return this.players.find(player => player.socketId === socketId);
};

// Method to find player by nickname
gameSessionSchema.methods.findPlayerByNickname = function (nickname) {
    return this.players.find(
        player => player.nickname.toLowerCase() === nickname.toLowerCase()
    );
};

// Method to remove player by socket ID
gameSessionSchema.methods.removePlayer = function (socketId) {
    this.players = this.players.filter(player => player.socketId !== socketId);
};

// Method to get leaderboard
gameSessionSchema.methods.getLeaderboard = function (limit = null) {
    const sorted = [...this.players].sort((a, b) => {
        if (b.score !== a.score) {
            return b.score - a.score;
        }
        // Tie breaker: earlier join time wins
        return a.joinedAt - b.joinedAt;
    });

    const leaderboard = sorted.map((player, index) => ({
        nickname: player.nickname,
        score: player.score,
        rank: index + 1,
        correctAnswers: player.answers.filter(a => a.isCorrect).length,
        totalAnswers: player.answers.length
    }));

    return limit ? leaderboard.slice(0, limit) : leaderboard;
};

const GameSession = mongoose.model('GameSession', gameSessionSchema);

module.exports = GameSession;
