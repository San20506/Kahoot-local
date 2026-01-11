import { useEffect, useCallback } from 'react';
import socket from '../services/socket';

/**
 * Custom hook for managing Socket.io events
 * @param {string} event - Event name to listen for
 * @param {function} handler - Callback function when event is received
 */
export const useSocket = (event, handler) => {
    useEffect(() => {
        if (event && handler) {
            socket.on(event, handler);

            return () => {
                socket.off(event, handler);
            };
        }
    }, [event, handler]);
};

/**
 * Custom hook to emit Socket.io events
 */
export const useSocketEmit = () => {
    const emit = useCallback((event, data, callback) => {
        socket.emit(event, data, callback);
    }, []);

    return emit;
};

/**
 * Custom hook for socket connection state
 */
export const useSocketConnection = () => {
    const [isConnected, setIsConnected] = React.useState(socket.connected);

    useEffect(() => {
        const onConnect = () => setIsConnected(true);
        const onDisconnect = () => setIsConnected(false);

        socket.on('connect', onConnect);
        socket.on('disconnect', onDisconnect);

        return () => {
            socket.off('connect', onConnect);
            socket.off('disconnect', onDisconnect);
        };
    }, []);

    return { isConnected, socketId: socket.id };
};

export default useSocket;
