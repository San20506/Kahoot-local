const express = require('express');
const router = express.Router();
const {
    createGame,
    getGameByPin,
    getGameResults
} = require('./game.controller');
const {
    validateGameCreation,
    validateGamePinParam,
    handleValidationErrors
} = require('../../middleware/validation');

// Create game session
router.post('/create',
    validateGameCreation,
    handleValidationErrors,
    createGame
);

// Get game by PIN
router.get('/:pin',
    validateGamePinParam,
    handleValidationErrors,
    getGameByPin
);

// Get game results
router.get('/:pin/results',
    validateGamePinParam,
    handleValidationErrors,
    getGameResults
);

module.exports = router;
