const GameSession = require('../models/GameSession');

/**
 * Generate a unique 6-digit game PIN
 * @returns {Promise<string>} 6-digit game PIN
 * @throws {Error} If unable to generate unique PIN after max retries
 */
const generateUniquePin = async () => {
    const maxRetries = parseInt(process.env.GAME_PIN_RETRIES) || 5;

    // Confusing patterns to avoid
    const avoidPatterns = [
        /^(\d)\1{5}$/, // All same digits (111111, 222222, etc.)
        /^012345$/,
        /^123456$/,
        /^654321$/,
    ];

    for (let attempt = 0; attempt < maxRetries; attempt++) {
        // Generate random 6-digit number (100000 - 999999)
        const pin = Math.floor(100000 + Math.random() * 900000).toString();

        // Check if PIN matches any confusing pattern
        const isConfusing = avoidPatterns.some(pattern => pattern.test(pin));
        if (isConfusing) {
            continue;
        }

        // Check if PIN already exists in active games
        const existingGame = await GameSession.findOne({
            gamePin: pin,
            status: { $in: ['lobby', 'active'] }
        });

        if (!existingGame) {
            return pin;
        }
    }

    throw new Error('Unable to generate unique game PIN after maximum retries');
};

module.exports = { generateUniquePin };
