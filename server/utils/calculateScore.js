/**
 * Calculate score with time bonus
 * Formula: Base Points + (Remaining Time / Total Time) × (Base Points × 0.5)
 * 
 * @param {boolean} isCorrect - Whether the answer is correct
 * @param {number} timeSpent - Time spent in milliseconds
 * @param {number} timeLimit - Total time limit in seconds
 * @param {number} pointValue - Base point value for the question
 * @returns {number} Points earned (0 if incorrect)
 */
const calculateScore = (isCorrect, timeSpent, timeLimit, pointValue) => {
    if (!isCorrect) {
        return 0;
    }

    const basePoints = pointValue;

    // Convert timeLimit from seconds to milliseconds
    const timeLimitMs = timeLimit * 1000;

    // Calculate remaining time
    const remainingTime = Math.max(0, timeLimitMs - timeSpent);

    // Calculate time bonus (up to 50% of base points)
    const timeBonus = (remainingTime / timeLimitMs) * (basePoints * 0.5);

    // Calculate final score
    const finalScore = Math.round(basePoints + timeBonus);

    return finalScore;
};

module.exports = { calculateScore };
