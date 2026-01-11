import React, { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import socket from '../../services/socket';
import useSocket from '../../hooks/useSocket';
import { CheckCircle2, XCircle, Clock } from 'lucide-react';

const AnswerScreen = () => {
    const { pin } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const { nickname, gamePin } = location.state || {};

    const [question, setQuestion] = useState(null);
    const [selectedAnswer, setSelectedAnswer] = useState(null);
    const [timeRemaining, setTimeRemaining] = useState(0);
    const [feedback, setFeedback] = useState(null);
    const [answeredAt, setAnsweredAt] = useState(null);

    const answerColors = [
        { bg: 'bg-answer-red', hover: 'hover:bg-red-600', text: 'text-white' },
        { bg: 'bg-answer-blue', hover: 'hover:bg-blue-600', text: 'text-white' },
        { bg: 'bg-answer-yellow', hover: 'hover:bg-yellow-600', text: 'text-white' },
        { bg: 'bg-answer-green', hover: 'hover:bg-green-600', text: 'text-white' }
    ];

    // Handle question start
    useSocket('question-start', (data) => {
        setQuestion(data);
        setSelectedAnswer(null);
        setFeedback(null);
        setAnsweredAt(null);
        setTimeRemaining(data.timeLimit);
    });

    // Handle answer feedback
    useSocket('answer-feedback', (data) => {
        setFeedback(data);
    });

    // Handle question results - navigate to results
    useSocket('question-results', (data) => {
        setTimeout(() => {
            // Show results briefly then go back to lobby or next question
            navigate(`/player/game/${pin}`, {
                state: { nickname, gamePin }
            });
        }, 5000);
    });

    // Timer countdown
    useEffect(() => {
        if (question && timeRemaining > 0 && !selectedAnswer) {
            const timer = setInterval(() => {
                setTimeRemaining(prev => Math.max(0, prev - 1));
            }, 1000);

            return () => clearInterval(timer);
        }
    }, [question, timeRemaining, selectedAnswer]);

    // Load question from navigation state on mount
    useEffect(() => {
        if (location.state?.questionData) {
            const data = location.state.questionData;
            setQuestion(data);
            setTimeRemaining(data.timeLimit);
        }
    }, [location.state]);

    const handleAnswerSelect = (answerIndex) => {
        if (selectedAnswer !== null || !question) return;

        setSelectedAnswer(answerIndex);
        setAnsweredAt(Date.now());

        // Calculate time spent
        const questionStartTime = new Date(question.startTime).getTime();
        const timeSpent = Date.now() - questionStartTime;

        // Submit answer
        socket.emit('submit-answer', {
            gamePin,
            answerIndex,
            timeSpent
        });
    };

    if (!question) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                <div className="text-center text-white">
                    <Clock className="w-16 h-16 mx-auto mb-4 animate-spin" />
                    <p className="text-xl">Waiting for next question...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary via-purple-600 to-secondary">
            {/* Timer Bar */}
            <div className="bg-white bg-opacity-20 backdrop-blur-md">
                <div
                    className="h-2 bg-secondary transition-all duration-1000"
                    style={{ width: `${(timeRemaining / question.timeLimit) * 100}%` }}
                />
            </div>

            {/* Header */}
            <div className="container mx-auto px-4 py-6">
                <div className="flex justify-between items-center text-white">
                    <div className="text-2xl font-bold">
                        {timeRemaining}s
                    </div>
                    <div className="text-lg">
                        {question.pointValue} points
                    </div>
                </div>
            </div>

            {/* Question */}
            <div className="container mx-auto px-4 pb-8">
                <div className="bg-white rounded-2xl shadow-2xl p-8 mb-8">
                    <h2 className="text-2xl md:text-3xl font-bold text-gray-800 text-center">
                        {question.questionText}
                    </h2>
                    {question.imageUrl && (
                        <div className="mt-6">
                            <img
                                src={question.imageUrl}
                                alt="Question"
                                className="max-w-full h-auto mx-auto rounded-lg shadow-lg"
                            />
                        </div>
                    )}
                </div>

                {/* Answers Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl mx-auto">
                    {question.answers.map((answer, index) => {
                        const colors = answerColors[index];
                        const isSelected = selectedAnswer === index;
                        const isDisabled = selectedAnswer !== null;

                        return (
                            <button
                                key={index}
                                onClick={() => handleAnswerSelect(index)}
                                disabled={isDisabled}
                                className={`
                  ${colors.bg} ${colors.text}
                  ${!isDisabled ? colors.hover : 'opacity-75 cursor-not-allowed'}
                  ${isSelected ? 'ring-4 ring-white scale-105' : ''}
                  rounded-xl p-6 md:p-8
                  transform transition-all
                  hover:scale-105
                  font-bold text-lg md:text-xl
                  shadow-lg
                  min-h-[120px]
                  flex items-center justify-center
                  relative
                `}
                            >
                                {answer.text}
                                {isSelected && (
                                    <div className="absolute top-2 right-2">
                                        <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                                            <span className="text-2xl">✓</span>
                                        </div>
                                    </div>
                                )}
                            </button>
                        );
                    })}
                </div>

                {/* Feedback */}
                {feedback && (
                    <div className="mt-8 max-w-2xl mx-auto">
                        <div className={`
              ${feedback.isCorrect ? 'bg-correct' : 'bg-incorrect'}
              rounded-2xl p-6 text-white text-center shadow-2xl
              transform transition-all animate-bounce-slow
            `}>
                            <div className="flex items-center justify-center mb-4">
                                {feedback.isCorrect ? (
                                    <CheckCircle2 className="w-16 h-16" />
                                ) : (
                                    <XCircle className="w-16 h-16" />
                                )}
                            </div>
                            <h3 className="text-2xl font-bold mb-2">
                                {feedback.isCorrect ? 'Correct!' : 'Incorrect'}
                            </h3>
                            <p className="text-xl">
                                +{feedback.pointsEarned} points
                            </p>
                            <p className="text-lg mt-2">
                                Total Score: {feedback.currentScore}
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AnswerScreen;
