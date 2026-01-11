import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import socket from '../../services/socket';
import useSocket from '../../hooks/useSocket';
import { gameAPI } from '../../services/api';
import { Users, Copy, Check, Play } from 'lucide-react';

const GameLobby = () => {
    const { pin } = useParams();
    const navigate = useNavigate();

    const [game, setGame] = useState(null);
    const [players, setPlayers] = useState([]);
    const [copied, setCopied] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadGame();
    }, [pin]);

    const loadGame = async () => {
        try {
            const gameData = await gameAPI.getByPin(pin);
            setGame(gameData);
            setLoading(false);
        } catch (err) {
            alert('Failed to load game');
            navigate('/host/quizzes');
        }
    };

    // Handle game state
    useSocket('game-state', (data) => {
        setPlayers(data.players || []);
    });

    // Handle player joined
    useSocket('player-joined', (data) => {
        setPlayers(prev => [...prev, {
            socketId: data.socketId,
            nickname: data.nickname,
            score: 0
        }]);
    });

    // Handle player left
    useSocket('player-left', (data) => {
        setPlayers(prev => prev.filter(p => p.socketId !== data.socketId));
    });

    const handleCopyPin = () => {
        navigator.clipboard.writeText(pin);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleStartGame = () => {
        // Start first question
        socket.emit('start-question', { gamePin: pin, questionIndex: 0 });
        navigate(`/host/game/${pin}/control`);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-primary to-secondary flex items-center justify-center">
                <div className="text-white text-xl">Loading game...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary via-purple-600 to-secondary">
            {/* Header */}
            <div className="bg-white bg-opacity-10 backdrop-blur-md border-b border-white border-opacity-20">
                <div className="container mx-auto px-4 py-6">
                    <div className="text-center">
                        <h2 className="text-2xl font-bold text-white mb-4">{game?.quiz?.title || 'Game Lobby'}</h2>

                        {/* Game PIN Display */}
                        <div className="inline-block bg-white rounded-2xl shadow-2xl p-8">
                            <p className="text-sm text-gray-600 mb-2">Game PIN:</p>
                            <div className="flex items-center space-x-4">
                                <div className="text-6xl font-bold text-primary tracking-widest">
                                    {pin}
                                </div>
                                <button
                                    onClick={handleCopyPin}
                                    className="p-3 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                                    title="Copy PIN"
                                >
                                    {copied ? (
                                        <Check className="w-6 h-6 text-green-600" />
                                    ) : (
                                        <Copy className="w-6 h-6 text-gray-600" />
                                    )}
                                </button>
                            </div>
                            <p className="text-sm text-gray-500 mt-2">Share this PIN with players</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Lobby Content */}
            <div className="container mx-auto px-4 py-12">
                <div className="max-w-6xl mx-auto">
                    {/* Players Section */}
                    <div className="bg-white rounded-2xl shadow-2xl p-8">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-2xl font-bold text-gray-800 flex items-center">
                                <Users className="w-6 h-6 mr-2 text-primary" />
                                Players in Lobby
                            </h2>
                            <div className="bg-primary text-white px-6 py-3 rounded-full font-bold text-lg">
                                {players.length} {players.length === 1 ? 'Player' : 'Players'}
                            </div>
                        </div>

                        {/* Players Grid */}
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 mb-8 min-h-[200px]">
                            {players.map((player) => (
                                <div
                                    key={player.socketId}
                                    className="bg-gradient-to-br from-purple-100 to-blue-100 rounded-lg p-4 transform transition-all hover:scale-105 animate-bounce-slow"
                                >
                                    <div className="flex flex-col items-center">
                                        <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center text-white font-bold text-xl mb-2">
                                            {player.nickname.charAt(0).toUpperCase()}
                                        </div>
                                        <p className="font-semibold text-gray-800 text-center text-sm truncate w-full">
                                            {player.nickname}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Empty State */}
                        {players.length === 0 && (
                            <div className="text-center py-12 text-gray-400">
                                <Users className="w-16 h-16 mx-auto mb-4 opacity-50 animate-pulse-slow" />
                                <p className="text-lg">Waiting for players to join...</p>
                                <p className="text-sm mt-2">
                                    Players can join at <strong>http://localhost:5173/player/join</strong>
                                </p>
                            </div>
                        )}

                        {/* Start Game Button */}
                        {players.length > 0 && (
                            <div className="text-center pt-6 border-t">
                                <button
                                    onClick={handleStartGame}
                                    className="bg-gradient-to-r from-green-500 to-green-600 text-white font-bold py-4 px-12 rounded-lg hover:from-green-600 hover:to-green-700 transform transition-all hover:scale-105 shadow-lg flex items-center space-x-3 mx-auto text-lg"
                                >
                                    <Play className="w-6 h-6" />
                                    <span>Start Game</span>
                                </button>
                                <p className="text-gray-500 text-sm mt-3">
                                    Make sure all players have joined before starting
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default GameLobby;
