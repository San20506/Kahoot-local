import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Home from './components/Home';
import JoinGame from './components/player/JoinGame';
import PlayerLobby from './components/player/PlayerLobby';
import AnswerScreen from './components/player/AnswerScreen';
import QuizLibrary from './components/host/QuizLibrary';
import QuizBuilder from './components/host/QuizBuilder';
import GameLobby from './components/host/GameLobby';
import HostController from './components/host/HostController';
import Results from './components/Results';
import './index.css';

function App() {
  return (
    <Router>
      <Routes>
        {/* Home */}
        <Route path="/" element={<Home />} />

        {/* Player Routes */}
        <Route path="/player/join" element={<JoinGame />} />
        <Route path="/player/game/:pin" element={<PlayerLobby />} />
        <Route path="/player/game/:pin/play" element={<AnswerScreen />} />

        {/* Host Routes */}
        <Route path="/host/quizzes" element={<QuizLibrary />} />
        <Route path="/host/quiz/new" element={<QuizBuilder />} />
        <Route path="/host/quiz/:id/edit" element={<QuizBuilder />} />
        <Route path="/host/game/:pin" element={<GameLobby />} />
        <Route path="/host/game/:pin/control" element={<HostController />} />

        {/* Results */}
        <Route path="/results/:pin" element={<Results />} />

        {/* Redirect unknown routes */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
