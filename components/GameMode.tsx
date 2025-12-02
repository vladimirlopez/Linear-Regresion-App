import React, { useState, useEffect, useMemo } from 'react';
import { InteractiveGraph } from './InteractiveGraph';
import { calculateRegression, generateRandomPoints } from '../utils/math';
import { Point, GameScenario } from '../types';
import { generateGameScenario } from '../services/geminiService';

export const GameMode: React.FC = () => {
  const [points, setPoints] = useState<Point[]>([]);
  const [scenario, setScenario] = useState<GameScenario | null>(null);
  const [userLine, setUserLine] = useState<{ start: Point; end: Point }>({
    start: { id: 's', x: 0, y: 50 },
    end: { id: 'e', x: 100, y: 50 }
  });
  
  const [gameState, setGameState] = useState<'playing' | 'revealed'>('playing');
  const [score, setScore] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  const bestFit = useMemo(() => calculateRegression(points), [points]);

  const initGame = async () => {
    setLoading(true);
    const newPoints = generateRandomPoints(8, 15); // Slightly easier variance
    setPoints(newPoints);
    setUserLine({ start: { id: 's', x: 0, y: 50 }, end: { id: 'e', x: 100, y: 50 } });
    setGameState('playing');
    setScore(null);

    // Optional: Fetch scenario from AI, or fallback
    const newScenario = await generateGameScenario();
    setScenario(newScenario);
    setLoading(false);
  };

  useEffect(() => {
    initGame();
  }, []);

  const calculateScore = () => {
    // Determine user slope and intercept from the two handles
    const mUser = (userLine.end.y - userLine.start.y) / (userLine.end.x - userLine.start.x);
    const bUser = userLine.start.y - mUser * userLine.start.x;

    // Calculate MSE for User Line vs Actual Data
    let userMSE = 0;
    let bestMSE = 0;

    points.forEach(p => {
        const userY = mUser * p.x + bUser;
        const bestY = bestFit.slope * p.x + bestFit.intercept;
        
        userMSE += Math.pow(p.y - userY, 2);
        bestMSE += Math.pow(p.y - bestY, 2);
    });

    // Score based on how close the MSE is to the optimal MSE
    // 100 points if perfect (impossible mostly), drops as error increases relative to optimal error
    // Using a ratio metric
    const errorRatio = Math.abs(userMSE - bestMSE) / (bestMSE + 1); // +1 prevents div by zero
    
    let calculatedScore = Math.max(0, 100 - (errorRatio * 50)); // Penalty scaling
    setScore(Math.round(calculatedScore));
    setGameState('revealed');
  };

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-6">
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200">
        
        {/* Header / Instructions */}
        <div className="bg-slate-900 p-6 text-white flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold mb-1">
                {loading ? "Generating Scenario..." : (scenario?.title || "Draw the Best Fit Line")}
            </h2>
            <p className="text-slate-300 text-sm max-w-xl">
               {loading ? "Please wait..." : (scenario?.description || "Drag the purple handles to fit the line through the data points as best as you can.")}
            </p>
          </div>
          <div className="flex gap-4">
             {gameState === 'revealed' && (
                 <div className="text-center px-4 py-1 bg-slate-800 rounded-lg border border-slate-700">
                    <div className="text-xs text-slate-400 uppercase tracking-wide">Score</div>
                    <div className={`text-3xl font-bold ${Number(score) > 80 ? 'text-green-400' : Number(score) > 50 ? 'text-yellow-400' : 'text-red-400'}`}>
                        {score}
                    </div>
                 </div>
             )}
          </div>
        </div>

        {/* Game Area */}
        <div className="p-6 bg-slate-50">
            <div className="relative bg-white rounded-xl shadow-sm border border-slate-200 p-2 mx-auto max-w-3xl">
                {loading ? (
                    <div className="h-[400px] flex items-center justify-center text-slate-400">
                        Loading Game...
                    </div>
                ) : (
                    <InteractiveGraph 
                        points={points} 
                        bestFitLine={bestFit} 
                        userLine={userLine}
                        setUserLine={setUserLine}
                        isGameMode={true}
                        showResiduals={gameState === 'revealed'} // Reveal actual line on game over
                    />
                )}
                
                {/* Axis Labels Overlay (based on scenario) */}
                {!loading && scenario && (
                    <>
                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-xs font-bold text-slate-500 bg-white/80 px-2 rounded">
                            {scenario.xLabel}
                        </div>
                        <div className="absolute top-1/2 left-4 -translate-y-1/2 -rotate-90 text-xs font-bold text-slate-500 bg-white/80 px-2 rounded origin-left">
                            {scenario.yLabel}
                        </div>
                    </>
                )}
            </div>
        </div>

        {/* Footer Controls */}
        <div className="p-6 bg-white border-t border-slate-100 flex justify-between items-center">
            <div className="text-sm text-slate-500">
                {gameState === 'playing' ? "Adjust the purple line handles." : "Compare your line (purple) with the best fit (blue)."}
            </div>
            
            <div className="flex gap-3">
                {gameState === 'playing' ? (
                    <button 
                        onClick={calculateScore}
                        className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-bold shadow-sm transition-transform active:scale-95"
                    >
                        Check Answer
                    </button>
                ) : (
                    <button 
                        onClick={initGame}
                        className="px-6 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg font-bold shadow-sm transition-transform active:scale-95 flex items-center gap-2"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
                        Next Level
                    </button>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};
