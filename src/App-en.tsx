import { Routes, Route } from 'react-router-dom';
import TradingView from './pages/TradingView';
import Analysis from './pages/Analysis';
import Profile from './pages/Profile';
import Assets from './pages/Assets';
import AINews from './pages/AINews';

function App() {
  return (
    <Routes>
      <Route path="/" element={<TradingView />} />
      <Route path="/analysis" element={<Analysis />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/assets" element={<Assets />} />
      <Route path="/ai-news" element={<AINews />} />
    </Routes>
  );
}

export default App;
