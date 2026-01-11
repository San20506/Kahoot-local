import React from 'react';

export const Loading = ({ message = 'Loading...' }) => {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-primary to-secondary">
            <div className="relative">
                <div className="w-16 h-16 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
            </div>
            <p className="mt-6 text-xl font-semibold text-white">{message}</p>
        </div>
    );
};

export default Loading;
