import React, { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import socket from '../../services/socket';
import useSocket from '../../hooks/useSocket';
import { Users, Clock, User } from 'lucide-react';

const PlayerLobby = () => {
    const { pin } = useParams();
    const location = useLocation();
    const navigate = useNavigate();
    const { nickname, gamePin } = location.state || {};

    const [players, setPlayers] = useState([]);
    const [gameStatus, setGameStatus] = useState('lobby');
    const [quizTitle, setQuizTitle] = useState('');

    // Handle game state
    useSocket('game-state', (data) => {
        setPlayers(data.players || []);
        setGameStatus(data.status);
        setQuizTitle(data.quiz?.title || '');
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

    // Handle question start - navigate to answer screen
    useSocket('question-start', (questionData) => {
        navigate(`/player/game/${pin}/play`, {
            state: { nickname, gamePin, questionData }
        });
    });

    useEffect(() => {
        // Redirect if no nickname
        if (!nickname || !gamePin) {
            navigate('/player/join');
        }
    }, [nickname, gamePin, navigate]);

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary via-purple-600 to-secondary">
            {/* Header */}
            <div className="bg-white bg-opacity-10 backdrop-blur-md border-b border-white border-opacity-20">
                <div className="container mx-auto px-4 py-6">
                    <div className="text-center">
                        <h2 className="text-2xl font-bold text-white mb-2">{quizTitle || 'Loading...'}</h2>
                        <div className="inline-flex items-center space-x-2 bg-white bg-opacity-20 px-6 py-2 rounded-full">
                            <User className="w-5 h-5 text-white" />
                            <span className="text-white font-semibold">{nickname}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Lobby Content */}
            <div className="container mx-auto px-4 py-12">
                <div className="max-w-4xl mx-auto">
                    {/* Waiting Message */}
                    <div className="bg-white rounded-2xl shadow-2xl p-8 mb-8">
                        <div className="text-center">
                            <Clock className="w-16 h-16 text-primary mx-auto mb-4 animate-pulse-slow" />
                            <h1 className="text-3xl font-bold text-gray-800 mb-2">
                                Waiting for host to start...
                            </h1>
                            <p className="text-gray-600">
                                Get ready! The quiz will begin soon.
                            </p>
                        </div>
                    </div>

                    {/* Players List */}
                    <div className="bg-white rounded-2xl shadow-2xl p-8">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-2xl font-bold text-gray-800 flex items-center">
                                <Users className="w-6 h-6 mr-2 text-primary" />
                                Players in Lobby
                            </h2>
                            <div className="bg-primary text-white px-4 py-2 rounded-full font-bold">
                                {players.length} {players.length === 1 ? 'Player' : 'Players'}
                            </div>
                        </div>

                        {/* Players Grid */}
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {players.map((player, index) => (
                                <div
                                    key={player.socketId}
                                    className="bg-gradient-to-br from-purple-100 to-blue-100 rounded-lg p-4 transform transition-all hover:scale-105"
                                >
                                    <div className="flex items-center space-x-3">
                                        <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white font-bold">
                                            {player.nickname.charAt(0).toUpperCase()}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-semibold text-gray-800 truncate">
                                                {player.nickname}
                                                {player.socketId === socket.id && (
                                                    <span className="ml-1 text-xs text-primary">(You)</span>
                                                )}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Empty State */}
                        {players.length === 0 && (
                            <div className="text-center py-12 text-gray-400">
                                <Users className="w-16 h-16 mx-auto mb-4 opacity-50" />
                                <p>No players yet...</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PlayerLobby;
