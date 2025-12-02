import React, { useState } from 'react';
import { SimulationMode } from './components/SimulationMode';
import { GameMode } from './components/GameMode';

enum Tab {
  SIMULATION = 'simulation',
  GAME = 'game'
}

const App: React.FC = () => {
  const [currentTab, setCurrentTab] = useState<Tab>(Tab.SIMULATION);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Navigation */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 p-1.5 rounded-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
                </svg>
              </div>
              <span className="font-bold text-xl text-slate-800 tracking-tight">Regress<span className="text-blue-600">IO</span></span>
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => setCurrentTab(Tab.SIMULATION)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${currentTab === Tab.SIMULATION ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
              >
                Lab Simulation
              </button>
              <button 
                onClick={() => setCurrentTab(Tab.GAME)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${currentTab === Tab.GAME ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}
              >
                Game Challenge
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 py-8">
        {currentTab === Tab.SIMULATION ? <SimulationMode /> : <GameMode />}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 py-6 text-center text-slate-400 text-sm">
          <p>© {new Date().getFullYear()} Linear Regression Educational Simulation. Powered by Gemini.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
