import React from 'react';
import { Trophy, Medal, Award } from 'lucide-react';

const Leaderboard = ({ players, currentPlayer = null, showRank = 5 }) => {
    const displayPlayers = players.slice(0, showRank);

    const getRankIcon = (rank) => {
        switch (rank) {
            case 1:
                return <Trophy className="w-6 h-6 text-yellow-400" />;
            case 2:
                return <Medal className="w-6 h-6 text-gray-400" />;
            case 3:
                return <Award className="w-6 h-6 text-amber-700" />;
            default:
                return null;
        }
    };

    const getRankColor = (rank) => {
        switch (rank) {
            case 1:
                return 'bg-gradient-to-r from-yellow-400 to-yellow-600';
            case 2:
                return 'bg-gradient-to-r from-gray-300 to-gray-500';
            case 3:
                return 'bg-gradient-to-r from-amber-400 to-amber-600';
            default:
                return 'bg-gradient-to-r from-blue-500 to-blue-700';
        }
    };

    return (
        <div className="w-full max-w-2xl mx-auto">
            <div className="bg-white rounded-lg shadow-2xl overflow-hidden">
                <div className="bg-primary p-6">
                    <h2 className="text-3xl font-bold text-white text-center">Leaderboard</h2>
                </div>

                <div className="p-4 space-y-3">
                    {displayPlayers.map((player, index) => {
                        const isCurrentPlayer = currentPlayer && player.nickname === currentPlayer;

                        return (
                            <div
                                key={player.nickname}
                                className={`
                  ${getRankColor(player.rank)}
                  ${isCurrentPlayer ? 'ring-4 ring-secondary' : ''}
                  rounded-lg p-4 transform transition-all hover:scale-105
                  flex items-center justify-between
                `}
                            >
                                <div className="flex items-center space-x-4">
                                    <div className="flex items-center justify-center w-12 h-12 bg-white bg-opacity-20 rounded-full">
                                        {getRankIcon(player.rank) || (
                                            <span className="text-2xl font-bold text-white">
                                                #{player.rank}
                                            </span>
                                        )}
                                    </div>

                                    <div>
                                        <p className="text-lg font-bold text-white">
                                            {player.nickname}
                                            {isCurrentPlayer && (
                                                <span className="ml-2 text-sm font-normal">(You)</span>
                                            )}
                                        </p>
                                        {player.correctAnswers !== undefined && (
                                            <p className="text-sm text-white text-opacity-80">
                                                {player.correctAnswers}/{player.totalAnswers} correct
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div className="text-right">
                                    <p className="text-2xl font-bold text-white">
                                        {player.score.toLocaleString()}
                                    </p>
                                    <p className="text-sm text-white text-opacity-80">points</p>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {players.length === 0 && (
                    <div className="p-8 text-center text-gray-500">
                        <p>No players yet</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Leaderboard;
