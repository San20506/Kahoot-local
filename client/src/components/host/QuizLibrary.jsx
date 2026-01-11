import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { quizAPI } from '../../services/api';
import { Plus, Edit, Trash2, Play, Search, Loader2 } from 'lucide-react';
import socket from '../../services/socket';
import { gameAPI } from '../../services/api';

const QuizLibrary = () => {
    const navigate = useNavigate();
    const [quizzes, setQuizzes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        loadQuizzes();
    }, []);

    const loadQuizzes = async () => {
        try {
            setLoading(true);
            const data = await quizAPI.getAll({ search: searchTerm });
            setQuizzes(data.quizzes || []);
        } catch (err) {
            setError('Failed to load quizzes');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        loadQuizzes();
    };

    const handleDelete = async (quizId) => {
        if (!window.confirm('Are you sure you want to delete this quiz?')) {
            return;
        }

        try {
            await quizAPI.delete(quizId);
            loadQuizzes();
        } catch (err) {
            alert(err.message || 'Failed to delete quiz');
        }
    };

    const handleStartGame = async (quizId) => {
        try {
            const gameData = await gameAPI.create(quizId, socket.id);
            navigate(`/host/game/${gameData.gamePin}`);
        } catch (err) {
            alert(err.message || 'Failed to start game');
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white shadow-sm border-b">
                <div className="container mx-auto px-4 py-6">
                    <div className="flex justify-between items-center">
                        <h1 className="text-3xl font-bold text-gray-800">My Quizzes</h1>
                        <button
                            onClick={() => navigate('/host/quiz/new')}
                            className="bg-primary text-white px-6 py-3 rounded-lg hover:bg-purple-700 transition-colors flex items-center space-x-2"
                        >
                            <Plus className="w-5 h-5" />
                            <span>Create Quiz</span>
                        </button>
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-4 py-8">
                {/* Search */}
                <form onSubmit={handleSearch} className="mb-8">
                    <div className="max-w-2xl">
                        <div className="flex gap-2">
                            <div className="relative flex-1">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                                <input
                                    type="text"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    placeholder="Search quizzes..."
                                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                                />
                            </div>
                            <button
                                type="submit"
                                className="px-6 py-3 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition-colors"
                            >
                                Search
                            </button>
                        </div>
                    </div>
                </form>

                {/* Loading */}
                {loading && (
                    <div className="text-center py-12">
                        <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto mb-4" />
                        <p className="text-gray-600">Loading quizzes...</p>
                    </div>
                )}

                {/* Error */}
                {error && (
                    <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded mb-4">
                        <p className="text-red-700">{error}</p>
                    </div>
                )}

                {/* Quiz Grid */}
                {!loading && quizzes.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {quizzes.map((quiz) => (
                            <div
                                key={quiz._id}
                                className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow overflow-hidden"
                            >
                                <div className="p-6">
                                    <h3 className="text-xl font-bold text-gray-800 mb-2 line-clamp-2">
                                        {quiz.title}
                                    </h3>
                                    <p className="text-gray-600 mb-4 line-clamp-2">
                                        {quiz.description || 'No description'}
                                    </p>
                                    <div className="flex items-center text-sm text-gray-500 mb-4">
                                        <span>{quiz.questionCount || 0} questions</span>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleStartGame(quiz._id)}
                                            className="flex-1 bg-gradient-to-r from-primary to-purple-600 text-white px-4 py-2 rounded-lg hover:from-purple-600 hover:to-primary transition-all flex items-center justify-center space-x-2"
                                        >
                                            <Play className="w-4 h-4" />
                                            <span>Start</span>
                                        </button>
                                        <button
                                            onClick={() => navigate(`/host/quiz/${quiz._id}/edit`)}
                                            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                                        >
                                            <Edit className="w-4 h-4 text-gray-600" />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(quiz._id)}
                                            className="px-4 py-2 border border-red-300 rounded-lg hover:bg-red-50 transition-colors"
                                        >
                                            <Trash2 className="w-4 h-4 text-red-600" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Empty State */}
                {!loading && quizzes.length === 0 && (
                    <div className="text-center py-12">
                        <div className="bg-white rounded-lg shadow-md p-12 max-w-md mx-auto">
                            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                <Plus className="w-12 h-12 text-gray-400" />
                            </div>
                            <h3 className="text-2xl font-bold text-gray-800 mb-2">No quizzes yet</h3>
                            <p className="text-gray-600 mb-6">
                                Create your first quiz to get started!
                            </p>
                            <button
                                onClick={() => navigate('/host/quiz/new')}
                                className="bg-primary text-white px-8 py-3 rounded-lg hover:bg-purple-700 transition-colors inline-flex items-center space-x-2"
                            >
                                <Plus className="w-5 h-5" />
                                <span>Create Your First Quiz</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default QuizLibrary;
