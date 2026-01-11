import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Gamepad2, Users, Trophy } from 'lucide-react';

const Home = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary via-purple-600 to-secondary flex items-center justify-center p-4">
            <div className="max-w-4xl w-full">
                {/* Logo/Title */}
                <div className="text-center mb-12">
                    <div className="inline-flex items-center justify-center w-24 h-24 bg-white rounded-full mb-6 shadow-2xl">
                        <Trophy className="w-12 h-12 text-primary" />
                    </div>
                    <h1 className="text-5xl md:text-6xl font-bold text-white mb-4">
                        Kahoot Clone
                    </h1>
                    <p className="text-xl text-white text-opacity-90">
                        Interactive Real-Time Quiz Platform
                    </p>
                </div>

                {/* Action Cards */}
                <div className="grid md:grid-cols-2 gap-6">
                    {/* Host Card */}
                    <div className="bg-white rounded-2xl shadow-2xl p-8 transform transition-all hover:scale-105">
                        <div className="text-center">
                            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary bg-opacity-10 rounded-full mb-4">
                                <Gamepad2 className="w-8 h-8 text-primary" />
                            </div>
                            <h2 className="text-2xl font-bold text-gray-800 mb-2">Host a Game</h2>
                            <p className="text-gray-600 mb-6">
                                Create quizzes and host live game sessions
                            </p>
                            <button
                                onClick={() => navigate('/host/quizzes')}
                                className="w-full bg-gradient-to-r from-primary to-purple-600 text-white font-bold py-4 px-6 rounded-lg hover:from-purple-600 hover:to-primary transform transition-all"
                            >
                                Go to Quiz Library
                            </button>
                        </div>
                    </div>

                    {/* Player Card */}
                    <div className="bg-white rounded-2xl shadow-2xl p-8 transform transition-all hover:scale-105">
                        <div className="text-center">
                            <div className="inline-flex items-center justify-center w-16 h-16 bg-secondary bg-opacity-10 rounded-full mb-4">
                                <Users className="w-8 h-8 text-secondary" />
                            </div>
                            <h2 className="text-2xl font-bold text-gray-800 mb-2">Join a Game</h2>
                            <p className="text-gray-600 mb-6">
                                Enter a game PIN to play with others
                            </p>
                            <button
                                onClick={() => navigate('/player/join')}
                                className="w-full bg-gradient-to-r from-secondary to-orange-600 text-white font-bold py-4 px-6 rounded-lg hover:from-orange-600 hover:to-secondary transform transition-all"
                            >
                                Enter Game PIN
                            </button>
                        </div>
                    </div>
                </div>

                {/* Features */}
                <div className="mt-12 text-center">
                    <div className="grid grid-cols-3 gap-4 text-white">
                        <div>
                            <div className="text-3xl font-bold mb-1">50+</div>
                            <div className="text-sm text-white text-opacity-80">Players per Game</div>
                        </div>
                        <div>
                            <div className="text-3xl font-bold mb-1">&lt;200ms</div>
                            <div className="text-sm text-white text-opacity-80">Response Time</div>
                        </div>
                        <div>
                            <div className="text-3xl font-bold mb-1">Real-time</div>
                            <div className="text-sm text-white text-opacity-80">Synchronization</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Home;
