import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { quizAPI } from '../../services/api';
import { Plus, Trash2, Save, ArrowLeft, CheckCircle } from 'lucide-react';

const QuizBuilder = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEditing = !!id;

    const [quiz, setQuiz] = useState({
        title: '',
        description: '',
        questions: [
            {
                questionText: '',
                timeLimit: 20,
                pointValue: 1000,
                answers: [
                    { text: '', isCorrect: false },
                    { text: '', isCorrect: false }
                ]
            }
        ]
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleAddQuestion = () => {
        setQuiz({
            ...quiz,
            questions: [
                ...quiz.questions,
                {
                    questionText: '',
                    timeLimit: 20,
                    pointValue: 1000,
                    answers: [
                        { text: '', isCorrect: false },
                        { text: '', isCorrect: false }
                    ]
                }
            ]
        });
    };

    const handleRemoveQuestion = (qIndex) => {
        if (quiz.questions.length <= 1) {
            alert('Quiz must have at least one question');
            return;
        }
        setQuiz({
            ...quiz,
            questions: quiz.questions.filter((_, i) => i !== qIndex)
        });
    };

    const handleAddAnswer = (qIndex) => {
        const updatedQuestions = [...quiz.questions];
        if (updatedQuestions[qIndex].answers.length >= 4) {
            alert('Maximum 4 answers per question');
            return;
        }
        updatedQuestions[qIndex].answers.push({ text: '', isCorrect: false });
        setQuiz({ ...quiz, questions: updatedQuestions });
    };

    const handleRemoveAnswer = (qIndex, aIndex) => {
        const updatedQuestions = [...quiz.questions];
        if (updatedQuestions[qIndex].answers.length <= 2) {
            alert('Minimum 2 answers per question');
            return;
        }
        updatedQuestions[qIndex].answers = updatedQuestions[qIndex].answers.filter((_, i) => i !== aIndex);
        setQuiz({ ...quiz, questions: updatedQuestions });
    };

    const handleQuestionChange = (qIndex, field, value) => {
        const updatedQuestions = [...quiz.questions];
        updatedQuestions[qIndex][field] = value;
        setQuiz({ ...quiz, questions: updatedQuestions });
    };

    const handleAnswerChange = (qIndex, aIndex, field, value) => {
        const updatedQuestions = [...quiz.questions];
        updatedQuestions[qIndex].answers[aIndex][field] = value;

        // If marking as correct, unmark others
        if (field === 'isCorrect' && value === true) {
            updatedQuestions[qIndex].answers.forEach((a, i) => {
                if (i !== aIndex) a.isCorrect = false;
            });
        }

        setQuiz({ ...quiz, questions: updatedQuestions });
    };

    const validateQuiz = () => {
        if (!quiz.title.trim()) {
            setError('Quiz title is required');
            return false;
        }

        for (let i = 0; i < quiz.questions.length; i++) {
            const q = quiz.questions[i];

            if (!q.questionText.trim()) {
                setError(`Question ${i + 1}: Question text is required`);
                return false;
            }

            const hasCorrect = q.answers.some(a => a.isCorrect);
            if (!hasCorrect) {
                setError(`Question ${i + 1}: Must have exactly one correct answer`);
                return false;
            }

            const emptyAnswers = q.answers.filter(a => !a.text.trim());
            if (emptyAnswers.length > 0) {
                setError(`Question ${i + 1}: All answers must have text`);
                return false;
            }
        }

        return true;
    };

    const handleSave = async () => {
        setError('');

        if (!validateQuiz()) {
            return;
        }

        setLoading(true);
        try {
            if (isEditing) {
                await quizAPI.update(id, quiz);
            } else {
                await quizAPI.create(quiz);
            }
            navigate('/host/quizzes');
        } catch (err) {
            setError(err.message || 'Failed to save quiz');
        } finally {
            setLoading(false);
        }
    };

    const answerColors = ['bg-answer-red', 'bg-answer-blue', 'bg-answer-yellow', 'bg-answer-green'];

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white shadow-sm border-b sticky top-0 z-10">
                <div className="container mx-auto px-4 py-4">
                    <div className="flex justify-between items-center">
                        <button
                            onClick={() => navigate('/host/quizzes')}
                            className="flex items-center space-x-2 text-gray-600 hover:text-gray-800"
                        >
                            <ArrowLeft className="w-5 h-5" />
                            <span>Back to Library</span>
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={loading}
                            className="bg-primary text-white px-6 py-2 rounded-lg hover:bg-purple-700 transition-colors flex items-center space-x-2 disabled:opacity-50"
                        >
                            <Save className="w-5 h-5" />
                            <span>{loading ? 'Saving...' : 'Save Quiz'}</span>
                        </button>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 py-8 max-w-4xl">
                {/* Error */}
                {error && (
                    <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded mb-6">
                        <p className="text-red-700 font-medium">{error}</p>
                    </div>
                )}

                {/* Quiz Details */}
                <div className="bg-white rounded-lg shadow-md p-6 mb-6">
                    <h2 className="text-2xl font-bold text-gray-800 mb-4">Quiz Details</h2>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Quiz Title *
                            </label>
                            <input
                                type="text"
                                value={quiz.title}
                                onChange={(e) => setQuiz({ ...quiz, title: e.target.value })}
                                placeholder="Enter quiz title"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                maxLength={100}
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Description
                            </label>
                            <textarea
                                value={quiz.description}
                                onChange={(e) => setQuiz({ ...quiz, description: e.target.value })}
                                placeholder="Enter quiz description (optional)"
                                rows={3}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                maxLength={500}
                            />
                        </div>
                    </div>
                </div>

                {/* Questions */}
                {quiz.questions.map((question, qIndex) => (
                    <div key={qIndex} className="bg-white rounded-lg shadow-md p-6 mb-6">
                        <div className="flex justify-between items-start mb-4">
                            <h3 className="text-xl font-bold text-gray-800">
                                Question {qIndex + 1}
                            </h3>
                            {quiz.questions.length > 1 && (
                                <button
                                    onClick={() => handleRemoveQuestion(qIndex)}
                                    className="text-red-600 hover:text-red-800"
                                >
                                    <Trash2 className="w-5 h-5" />
                                </button>
                            )}
                        </div>

                        {/* Question Text */}
                        <div className="mb-4">
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Question Text *
                            </label>
                            <input
                                type="text"
                                value={question.questionText}
                                onChange={(e) => handleQuestionChange(qIndex, 'questionText', e.target.value)}
                                placeholder="Enter your question"
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                maxLength={200}
                            />
                        </div>

                        {/* Time and Points */}
                        <div className="grid grid-cols-2 gap-4 mb-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Time Limit (seconds)
                                </label>
                                <input
                                    type="number"
                                    value={question.timeLimit}
                                    onChange={(e) => handleQuestionChange(qIndex, 'timeLimit', parseInt(e.target.value))}
                                    min={5}
                                    max={120}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Point Value
                                </label>
                                <input
                                    type="number"
                                    value={question.pointValue}
                                    onChange={(e) => handleQuestionChange(qIndex, 'pointValue', parseInt(e.target.value))}
                                    min={100}
                                    max={2000}
                                    step={100}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                />
                            </div>
                        </div>

                        {/* Answers */}
                        <div className="space-y-3">
                            <label className="block text-sm font-semibold text-gray-700">
                                Answers (mark the correct one)
                            </label>

                            {question.answers.map((answer, aIndex) => (
                                <div key={aIndex} className="flex items-center space-x-2">
                                    <div className={`w-4 h-4 rounded-sm ${answerColors[aIndex]}`} />
                                    <input
                                        type="text"
                                        value={answer.text}
                                        onChange={(e) => handleAnswerChange(qIndex, aIndex, 'text', e.target.value)}
                                        placeholder={`Answer ${aIndex + 1}`}
                                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                        maxLength={75}
                                    />
                                    <button
                                        onClick={() => handleAnswerChange(qIndex, aIndex, 'isCorrect', !answer.isCorrect)}
                                        className={`p-2 rounded-lg transition-colors ${answer.isCorrect
                                            ? 'bg-green-500 text-white'
                                            : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                                            }`}
                                        title={answer.isCorrect ? 'Correct answer' : 'Mark as correct'}
                                    >
                                        <CheckCircle className="w-5 h-5" />
                                    </button>
                                    {question.answers.length > 2 && (
                                        <button
                                            onClick={() => handleRemoveAnswer(qIndex, aIndex)}
                                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                                        >
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    )}
                                </div>
                            ))}

                            {question.answers.length < 4 && (
                                <button
                                    onClick={() => handleAddAnswer(qIndex)}
                                    className="text-primary hover:text-purple-700 text-sm font-medium flex items-center space-x-1"
                                >
                                    <Plus className="w-4 h-4" />
                                    <span>Add Answer</span>
                                </button>
                            )}
                        </div>
                    </div>
                ))}

                {/* Add Question Button */}
                <button
                    onClick={handleAddQuestion}
                    className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-4 rounded-lg transition-colors flex items-center justify-center space-x-2"
                >
                    <Plus className="w-5 h-5" />
                    <span>Add Question</span>
                </button>
            </div>
        </div>
    );
};

export default QuizBuilder;
