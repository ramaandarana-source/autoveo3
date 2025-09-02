
import React, { useState } from 'react';
import Navigation from './components/Navigation';
import RecordingGenerator from './components/RecordingGenerator';
import VideoGenerator from './components/VideoGenerator';
import PangkalanView from './components/PangkalanView';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState('video');

  return (
    <div className="min-h-screen bg-background flex flex-col animate-[fadeIn_0.5s_ease-in-out]">
      <header className="w-full p-4 bg-foreground border-b border-border flex items-center justify-between flex-wrap gap-4 animate-[slideInDown_0.5s_ease-in-out]">
        <RecordingGenerator />
        <Navigation activeView={activeView} setActiveView={setActiveView} />
      </header>

      <main className="w-full flex-grow p-4 sm:p-6 lg:p-8">
        <div style={{ display: activeView === 'pangkalan' ? 'block' : 'none' }}>
          <PangkalanView />
        </div>
        <div style={{ display: activeView === 'video' ? 'block' : 'none' }}>
          <VideoGenerator />
        </div>
      </main>
      <style>{`
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideInLeft { from { transform: translateX(-20px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        @keyframes slideInDown { from { transform: translateY(-20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        @keyframes fadeInUp { from { transform: translateY(20px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        ::selection { background-color: #39FF14; color: #0D1117; }
        ::-moz-selection { background-color: #39FF14; color: #0D1117; }
        .blinking-cursor {
            animation: blink 1s step-end infinite;
        }
        @keyframes blink {
            from, to { color: transparent }
            50% { color: #39FF14; }
        }
        .modal-overlay {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background-color: rgba(13, 17, 23, 0.9);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 50;
            animation: fadeIn 0.2s ease-in-out;
        }
        .modal-content {
            background-color: #0D1117;
            border: 1px solid #30363D;
            padding: 2rem;
            width: 90%;
            max-width: 500px;
            animation: fadeInUp 0.2s ease-in-out;
        }
      `}</style>
    </div>
  );
};

export default App;
