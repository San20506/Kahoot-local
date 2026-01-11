import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { gameAPI } from '../services/api';
import Leaderboard from './shared/Leaderboard';
import { Trophy, Download, Home } from 'lucide-react';

const Results = () => {
    const { pin } = useParams();
    const navigate = useNavigate();
    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadResults();
    }, [pin]);

    const loadResults = async () => {
        try {
            const data = await gameAPI.getResults(pin);
            setResults(data);
        } catch (err) {
            console.error('Failed to load results', err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white">
                <div className="text-2xl">Loading results...</div>
            </div>
        );
    }

    if (!results) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white">
                <div className="text-2xl">Results not available</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary via-purple-600 to-secondary py-12 px-4">
            <div className="container mx-auto max-w-6xl">
                {/* Header */}
                <div className="text-center mb-12">
                    <Trophy className="w-20 h-20 text-yellow-300 mx-auto mb-4" />
                    <h1 className="text-5xl font-bold text-white mb-4">Game Complete!</h1>
                    <p className="text-xl text-white text-opacity-90">{results.quiz.title}</p>
                    <p className="text-white text-opacity-75 mt-2">
                        {results.quiz.totalQuestions} questions completed
                    </p>
                </div>

                {/* Final Leaderboard */}
                <div className="mb-8">
                    <Leaderboard
                        players={results.finalLeaderboard}
                        showRank={results.finalLeaderboard.length}
                    />
                </div>

                {/* Question Statistics */}
                <div className="bg-white rounded-2xl shadow-2xl p-8 mb-8">
                    <h2 className="text-2xl font-bold text-gray-800 mb-6">Question Statistics</h2>
                    <div className="space-y-4">
                        {results.questionStatistics.map((stat, index) => (
                            <div key={index} className="border-b border-gray-200 pb-4 last:border-0">
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="font-semibold text-gray-800 flex-1">
                                        {index + 1}. {stat.questionText}
                                    </h3>
                                    <div className="text-right ml-4">
                                        <div className="text-sm text-gray-600">Correct</div>
                                        <div className="text-lg font-bold text-green-600">
                                            {stat.correctPercentage.toFixed(0)}%
                                        </div>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                                    {stat.answerDistribution.map((count, aIndex) => (
                                        <div key={aIndex} className="bg-gray-100 rounded px-3 py-2">
                                            <span className="text-gray-600">Answer {aIndex + 1}:</span>
                                            <span className="font-semibold ml-1">{count}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Actions */}
                <div className="flex justify-center space-x-4">
                    <button
                        onClick={() => navigate('/')}
                        className="bg-white text-primary px-8 py-4 rounded-lg font-bold hover:bg-gray-100 transition-colors flex items-center space-x-2"
                    >
                        <Home className="w-5 h-5" />
                        <span>Back to Home</span>
                    </button>
                    <button
                        onClick={() => window.print()}
                        className="bg-secondary text-white px-8 py-4 rounded-lg font-bold hover:bg-orange-600 transition-colors flex items-center space-x-2"
                    >
                        <Download className="w-5 h-5" />
                        <span>Export Results</span>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Results;
