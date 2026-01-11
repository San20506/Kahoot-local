/**
 * Validate and sanitize nickname
 * Rules: 3-20 chars, alphanumeric + spaces/hyphens/underscores, trim whitespace
 * 
 * @param {string} nickname - Raw nickname input
 * @returns {Object} { valid: boolean, sanitized: string, error: string }
 */
const validateNickname = (nickname) => {
    if (!nickname) {
        return { valid: false, sanitized: '', error: 'Nickname is required' };
    }

    // Trim whitespace
    const trimmed = nickname.trim();

    // Check length
    if (trimmed.length < 3) {
        return { valid: false, sanitized: trimmed, error: 'Nickname must be at least 3 characters' };
    }

    if (trimmed.length > 20) {
        return { valid: false, sanitized: trimmed, error: 'Nickname cannot exceed 20 characters' };
    }

    // Check allowed characters (letters, numbers, spaces, hyphens, underscores)
    const allowedPattern = /^[a-zA-Z0-9\s\-_]+$/;
    if (!allowedPattern.test(trimmed)) {
        return { valid: false, sanitized: trimmed, error: 'Nickname can only contain letters, numbers, spaces, hyphens, and underscores' };
    }

    // Cannot start or end with space
    if (trimmed.startsWith(' ') || trimmed.endsWith(' ')) {
        return { valid: false, sanitized: trimmed, error: 'Nickname cannot start or end with a space' };
    }

    return { valid: true, sanitized: trimmed, error: null };
};

/**
 * Validate game PIN format
 * 
 * @param {string} pin - Game PIN
 * @returns {boolean} True if valid
 */
const validateGamePin = (pin) => {
    if (!pin) return false;

    // Must be exactly 6 digits
    const pinPattern = /^\d{6}$/;
    return pinPattern.test(pin);
};

/**
 * Validate answer index
 * 
 * @param {number} answerIndex - Answer index
 * @param {number} maxIndex - Maximum valid index
 * @returns {boolean} True if valid
 */
const validateAnswerIndex = (answerIndex, maxIndex) => {
    return Number.isInteger(answerIndex) && answerIndex >= 0 && answerIndex <= maxIndex;
};

module.exports = {
    validateNickname,
    validateGamePin,
    validateAnswerIndex
};
