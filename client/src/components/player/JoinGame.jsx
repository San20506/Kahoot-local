import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import socket from '../../services/socket';
import { gameAPI } from '../../services/api';
import { Gamepad2, Users, Loader2 } from 'lucide-react';

const JoinGame = () => {
    const navigate = useNavigate();
    const [gamePin, setGamePin] = useState('');
    const [nickname, setNickname] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleJoin = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            // Validate inputs
            if (!gamePin || gamePin.length !== 6) {
                setError('Please enter a valid 6-digit game PIN');
                setLoading(false);
                return;
            }

            if (!nickname || nickname.trim().length < 3) {
                setError('Nickname must be at least 3 characters');
                setLoading(false);
                return;
            }

            // Join game via socket
            socket.emit('join-game', { gamePin, nickname: nickname.trim() }, (response) => {
                if (response.success) {
                    // Navigate to player lobby
                    navigate(`/player/game/${gamePin}`, {
                        state: { nickname: nickname.trim(), gamePin }
                    });
                } else {
                    setError(response.error || 'Failed to join game');
                    setLoading(false);
                }
            });
        } catch (err) {
            setError('Failed to join game. Please try again.');
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary via-purple-600 to-secondary flex items-center justify-center p-4">
            <div className="max-w-md w-full">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-full mb-4">
                        <Gamepad2 className="w-10 h-10 text-primary" />
                    </div>
                    <h1 className="text-4xl font-bold text-white mb-2">Join Game</h1>
                    <p className="text-white text-opacity-90">Enter the game PIN from your host</p>
                </div>

                {/* Join Form */}
                <div className="bg-white rounded-2xl shadow-2xl p-8">
                    <form onSubmit={handleJoin} className="space-y-6">
                        {/* Game PIN Input */}
                        <div>
                            <label htmlFor="gamePin" className="block text-sm font-semibold text-gray-700 mb-2">
                                Game PIN
                            </label>
                            <input
                                type="text"
                                id="gamePin"
                                value={gamePin}
                                onChange={(e) => setGamePin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                                placeholder="Enter 6-digit PIN"
                                className="w-full px-4 py-3 text-2xl font-bold text-center border-2 border-gray-300 rounded-lg focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none tracking-widest"
                                maxLength={6}
                                required
                            />
                        </div>

                        {/* Nickname Input */}
                        <div>
                            <label htmlFor="nickname" className="block text-sm font-semibold text-gray-700 mb-2">
                                Your Nickname
                            </label>
                            <input
                                type="text"
                                id="nickname"
                                value={nickname}
                                onChange={(e) => setNickname(e.target.value.slice(0, 20))}
                                placeholder="Enter your nickname"
                                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary focus:ring-2 focus:ring-primary focus:outline-none"
                                maxLength={20}
                                required
                            />
                            <p className="mt-1 text-xs text-gray-500">
                                {nickname.length}/20 characters
                            </p>
                        </div>

                        {/* Error Message */}
                        {error && (
                            <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded">
                                <p className="text-red-700 text-sm font-medium">{error}</p>
                            </div>
                        )}

                        {/* Submit Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gradient-to-r from-primary to-purple-600 text-white font-bold py-4 px-6 rounded-lg hover:from-purple-600 hover:to-primary transform transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center space-x-2"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                    <span>Joining...</span>
                                </>
                            ) : (
                                <>
                                    <Users className="w-5 h-5" />
                                    <span>Join Game</span>
                                </>
                            )}
                        </button>
                    </form>
                </div>

                {/* Back to Home */}
                <div className="text-center mt-6">
                    <button
                        onClick={() => navigate('/')}
                        className="text-white hover:text-gray-200 transition-colors"
                    >
                        ← Back to Home
                    </button>
                </div>
            </div>
        </div>
    );
};

export default JoinGame;
