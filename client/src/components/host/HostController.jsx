import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import socket from '../../services/socket';
import useSocket from '../../hooks/useSocket';
import { quizAPI } from '../../services/api';
import { ArrowRight, Square } from 'lucide-react';

const HostController = () => {
    const { pin } = useParams();
    const navigate = useNavigate();

    const [quiz, setQuiz] = useState(null);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [answeredPlayers, setAnsweredPlayers] = useState([]);
    const [totalPlayers, setTotalPlayers] = useState(0);
    const [showResults, setShowResults] = useState(false);
    const [results, setResults] = useState(null);

    // Load quiz data
    useEffect(() => {
        const loadQuiz = async () => {
            try {
                // Get game info to find quiz ID
                const response = await fetch(`http://localhost:3000/api/games/${pin}`);
                const gameData = await response.json();

                const quizData = await quizAPI.getById(gameData.quiz._id);
                setQuiz(quizData);
            } catch (err) {
                console.error('Failed to load quiz', err);
            }
        };
        loadQuiz();
    }, [pin]);

    // Handle answer submissions
    useSocket('answer-submitted', (data) => {
        setAnsweredPlayers(prev => [...prev, data.nickname]);
    });

    // Handle game state
    useSocket('game-state', (data) => {
        setTotalPlayers(data.players?.length || 0);
    });

    // Handle player count updates
    useSocket('player-joined', () => {
        setTotalPlayers(prev => prev + 1);
    });

    useSocket('player-left', () => {
        setTotalPlayers(prev => Math.max(0, prev - 1));
    });

    // Handle question results
    useSocket('question-results', (data) => {
        setResults(data);
        setShowResults(true);
    });

    const handleNextQuestion = () => {
        if (showResults) {
            // Move to next question
            if (currentQuestionIndex + 1 < quiz.questions.length) {
                setCurrentQuestionIndex(prev => prev + 1);
                setShowResults(false);
                setAnsweredPlayers([]);
                setResults(null);

                // Start next question
                socket.emit('start-question', {
                    gamePin: pin,
                    questionIndex: currentQuestionIndex + 1
                });
            } else {
                // End game
                handleEndGame();
            }
        } else {
            // Show results for current question
            socket.emit('next-question', { gamePin: pin });
        }
    };

    const handleEndGame = () => {
        socket.emit('end-game', { gamePin: pin });
        navigate(`/results/${pin}`);
    };

    if (!quiz) {
        return (
            <div className="min-h-screen bg-gray-900 flex items-center justify-center text-white">
                Loading...
            </div>
        );
    }

    const currentQuestion = quiz.questions[currentQuestionIndex];
    const answerColors = ['bg-answer-red', 'bg-answer-blue', 'bg-answer-yellow', 'bg-answer-green'];

    return (
        <div className="min-h-screen bg-gray-900 text-white">
            {/* Header */}
            <div className="bg-gray-800 border-b border-gray-700 p-4">
                <div className="container mx-auto flex justify-between items-center">
                    <div>
                        <p className="text-sm text-gray-400">Question {currentQuestionIndex + 1} of {quiz.questions.length}</p>
                        <h2 className="text-xl font-bold">{quiz.title}</h2>
                    </div>
                    <div className="flex items-center space-x-4">
                        <div className="bg-gray-700 px-4 py-2 rounded-lg">
                            <span className="text-sm text-gray-400">Answered: </span>
                            <span className="font-bold">{answeredPlayers.length}/{totalPlayers}</span>
                        </div>
                        <button
                            onClick={handleEndGame}
                            className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg font-semibold transition-colors"
                        >
                            End Game
                        </button>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 py-8">
                {!showResults ? (
                    /* Question Display */
                    <div className="max-w-4xl mx-auto">
                        <div className="bg-white text-gray-900 rounded-2xl p-8 mb-8 shadow-2xl">
                            <h1 className="text-3xl font-bold text-center">
                                {currentQuestion.questionText}
                            </h1>
                            <div className="mt-4 text-center text-gray-600">
                                <span className="text-lg">{currentQuestion.timeLimit}s</span>
                                <span className="mx-2">•</span>
                                <span className="text-lg">{currentQuestion.pointValue} points</span>
                            </div>
                        </div>

                        {/* Answer Preview */}
                        <div className="grid grid-cols-2 gap-4 mb-8">
                            {currentQuestion.answers.map((answer, index) => (
                                <div
                                    key={index}
                                    className={`${answerColors[index]} rounded-xl p-6 text-white font-bold text-lg text-center shadow-lg`}
                                >
                                    {answer.text}
                                </div>
                            ))}
                        </div>

                        {/* Players Who Answered */}
                        <div className="bg-gray-800 rounded-xl p-6">
                            <h3 className="text-lg font-semibold mb-4">Players Answered:</h3>
                            <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2">
                                {answeredPlayers.map((nickname, i) => (
                                    <div key={i} className="bg-gray-700 rounded-lg p-2 text-center text-sm truncate">
                                        {nickname}
                                    </div>
                                ))}
                            </div>
                            {answeredPlayers.length === 0 && (
                                <p className="text-gray-400 text-center py-4">Waiting for answers...</p>
                            )}
                        </div>

                        {/* Next Button */}
                        <div className="text-center mt-8">
                            <button
                                onClick={handleNextQuestion}
                                disabled={answeredPlayers.length === 0}
                                className="bg-primary hover:bg-purple-700 disabled:bg-gray-600 disabled:cursor-not-allowed px-12 py-4 rounded-lg font-bold text-lg transition-all transform hover:scale-105 flex items-center space-x-2 mx-auto"
                            >
                                <span>Show Results</span>
                                <ArrowRight className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                ) : (
                    /* Results Display */
                    <div className="max-w-6xl mx-auto">
                        <div className="bg-white text-gray-900 rounded-2xl p-8 mb-8 shadow-2xl">
                            <h2 className="text-2xl font-bold mb-6 text-center">Question Results</h2>

                            {/* Answer Statistics */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                                {results?.answerStatistics.map((stat) => {
                                    const isCorrect = stat.answerIndex === results.correctAnswerIndex;
                                    return (
                                        <div
                                            key={stat.answerIndex}
                                            className={`${answerColors[stat.answerIndex]} bg-opacity-20 border-2 ${isCorrect ? 'border-green-500' : 'border-transparent'
                                                } rounded-xl p-6 relative`}
                                        >
                                            {isCorrect && (
                                                <div className="absolute top-2 right-2 bg-green-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                                                    Correct
                                                </div>
                                            )}
                                            <div className="text-gray-900 font-bold mb-2">{stat.answerText}</div>
                                            <div className="text-3xl font-bold text-gray-800 mb-2">{stat.count} players</div>
                                            <div className="bg-gray-300 rounded-full h-4 overflow-hidden">
                                                <div
                                                    className={`${answerColors[stat.answerIndex]} h-full transition-all duration-1000`}
                                                    style={{ width: `${stat.percentage}%` }}
                                                />
                                            </div>
                                            <div className="text-sm text-gray-600 mt-1">{stat.percentage.toFixed(1)}%</div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Top Players */}
                            {results?.topPlayers && results.topPlayers.length > 0 && (
                                <div>
                                    <h3 className="text-xl font-bold mb-4">Top Players</h3>
                                    <div className="space-y-2">
                                        {results.topPlayers.slice(0, 5).map((player, index) => (
                                            <div key={index} className="flex items-center justify-between bg-gray-100 rounded-lg p-4">
                                                <div className="flex items-center space-x-4">
                                                    <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white font-bold">
                                                        #{player.rank}
                                                    </div>
                                                    <span className="font-semibold">{player.nickname}</span>
                                                </div>
                                                <span className="text-xl font-bold text-primary">{player.score}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Next Button */}
                        <div className="text-center">
                            <button
                                onClick={handleNextQuestion}
                                className="bg-primary hover:bg-purple-700 px-12 py-4 rounded-lg font-bold text-lg transition-all transform hover:scale-105 flex items-center space-x-2 mx-auto"
                            >
                                <span>
                                    {currentQuestionIndex + 1 < quiz.questions.length ? 'Next Question' : 'End Game'}
                                </span>
                                <ArrowRight className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default HostController;
