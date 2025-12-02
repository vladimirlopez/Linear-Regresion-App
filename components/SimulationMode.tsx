import React, { useState, useEffect, useMemo } from 'react';
import { InteractiveGraph } from './InteractiveGraph';
import { ResidualsChart } from './ResidualsChart';
import { calculateRegression, generateRandomPoints, generateId } from '../utils/math';
import { Point } from '../types';
import { getMathExplanation } from '../services/geminiService';

export const SimulationMode: React.FC = () => {
  const [points, setPoints] = useState<Point[]>(generateRandomPoints(6));
  const [explanation, setExplanation] = useState<string>("");
  const [loadingAI, setLoadingAI] = useState(false);
  const [showMath, setShowMath] = useState(false);

  const regression = useMemo(() => calculateRegression(points), [points]);

  const handleRandomize = () => {
    setPoints(generateRandomPoints(6 + Math.floor(Math.random() * 4)));
    setExplanation("");
  };

  const handleAskAI = async () => {
    setLoadingAI(true);
    const text = await getMathExplanation(points, regression);
    setExplanation(text);
    setLoadingAI(false);
  };

  const handleAddPoint = () => {
    setPoints([...points, { id: generateId(), x: 50, y: 50 }]);
  };

  const handleRemovePoint = (id: string) => {
    if (points.length > 2) {
      setPoints(points.filter(p => p.id !== id));
    }
  };

  const handlePointChange = (id: string, field: 'x' | 'y', value: string) => {
    const num = parseFloat(value);
    if (!isNaN(num)) {
      setPoints(points.map(p => p.id === id ? { ...p, [field]: num } : p));
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-4 md:p-6 max-w-7xl mx-auto">
      {/* Left Column: Controls & Stats */}
      <div className="space-y-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h2 className="text-xl font-bold text-slate-800 mb-4">Regression Stats</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
              <div className="text-xs text-blue-600 font-semibold uppercase">Slope (m)</div>
              <div className="text-2xl font-mono text-blue-900">{regression.slope.toFixed(3)}</div>
            </div>
            <div className="p-3 bg-indigo-50 rounded-lg border border-indigo-100">
              <div className="text-xs text-indigo-600 font-semibold uppercase">Intercept (b)</div>
              <div className="text-2xl font-mono text-indigo-900">{regression.intercept.toFixed(3)}</div>
            </div>
            <div className="col-span-2 p-3 bg-emerald-50 rounded-lg border border-emerald-100 flex justify-between items-center">
              <div>
                <div className="text-xs text-emerald-600 font-semibold uppercase">Correlation (R²)</div>
                <div className="text-2xl font-mono text-emerald-900">{regression.rSquared.toFixed(3)}</div>
              </div>
              <div className="text-right text-xs text-emerald-700 max-w-[120px] font-medium">
                {regression.rSquared > 0.8 ? "Strong Fit" : regression.rSquared > 0.5 ? "Moderate Fit" : "Weak Fit"}
              </div>
            </div>
          </div>
          
          <div className="mt-4 pt-4 border-t border-slate-100">
            <p className="font-mono text-sm text-slate-600 bg-slate-50 p-2 rounded border border-slate-100 text-center">
              y = {regression.slope.toFixed(2)}x + {regression.intercept.toFixed(2)}
            </p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-bold text-slate-800">Data Points</h2>
            <div className="flex gap-2">
                 <button onClick={handleAddPoint} className="text-xs px-2 py-1 bg-slate-100 hover:bg-slate-200 rounded text-slate-600 font-medium transition-colors border border-slate-200">+ Add</button>
                 <button onClick={handleRandomize} className="text-xs px-2 py-1 bg-slate-100 hover:bg-slate-200 rounded text-slate-600 font-medium transition-colors border border-slate-200">Randomize</button>
            </div>
          </div>
          <div className="max-h-[300px] overflow-y-auto space-y-2 pr-2 custom-scrollbar">
            {points.map((p, i) => (
              <div key={p.id} className="flex items-center gap-2 text-sm group hover:bg-slate-50 p-1 rounded transition-colors">
                <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                  <span className="text-blue-600 font-bold text-[10px]">{i + 1}</span>
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-slate-400 font-mono text-xs">x:</span>
                  <input 
                    type="number" 
                    value={Math.round(p.x)} 
                    onChange={(e) => handlePointChange(p.id, 'x', e.target.value)}
                    className="w-14 p-1 border border-slate-200 rounded text-center focus:ring-2 focus:ring-blue-500 outline-none text-slate-700 bg-white"
                  />
                </div>
                <div className="flex items-center gap-1">
                  <span className="text-slate-400 font-mono text-xs">y:</span>
                  <input 
                    type="number" 
                    value={Math.round(p.y)} 
                    onChange={(e) => handlePointChange(p.id, 'y', e.target.value)}
                    className="w-14 p-1 border border-slate-200 rounded text-center focus:ring-2 focus:ring-blue-500 outline-none text-slate-700 bg-white"
                  />
                </div>
                 <button 
                    onClick={() => handleRemovePoint(p.id)}
                    className="ml-auto text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity px-2"
                    title="Remove point"
                 >
                    &times;
                 </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Middle: Graph */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white p-2 rounded-xl shadow-lg border border-slate-200">
            <InteractiveGraph 
                points={points} 
                setPoints={setPoints} 
                bestFitLine={regression} 
                showResiduals={showMath}
            />
        </div>

        {/* Math & AI Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
                <div className="flex justify-between items-center mb-4">
                     <h3 className="font-bold text-slate-800">Math Behind It</h3>
                     <button 
                        onClick={() => setShowMath(!showMath)}
                        className={`text-xs px-3 py-1 rounded-full transition-colors border ${showMath ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border-slate-200'}`}
                     >
                        {showMath ? "Hide Details" : "Show Details"}
                     </button>
                </div>
                
                {showMath ? (
                    <div className="space-y-4">
                        <p className="text-sm text-slate-600">
                            We use the <strong>Least Squares Method</strong> to minimize the sum of squared vertical distances (residuals) between points and the line.
                        </p>
                        <div className="p-3 bg-slate-50 rounded text-xs font-mono text-slate-700 space-y-1 overflow-x-auto border border-slate-100">
                            <p>m = [n(&sum;xy) - (&sum;x)(&sum;y)] / [n(&sum;x²) - (&sum;x)²]</p>
                            <p>b = [&sum;y - m(&sum;x)] / n</p>
                        </div>
                         <ResidualsChart points={points} line={regression} />
                    </div>
                ) : (
                    <div className="text-center py-8 text-slate-500 text-sm flex flex-col items-center gap-2">
                        <svg className="w-8 h-8 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"></path></svg>
                        <p>Click "Show Details" to see the formula and residuals chart.</p>
                    </div>
                )}
             </div>

             <div className="bg-gradient-to-br from-indigo-50 to-white p-6 rounded-xl shadow-sm border border-indigo-100">
                <div className="flex items-center gap-2 mb-4">
                     <div className="p-1.5 bg-indigo-100 rounded-lg">
                        <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                     </div>
                     <h3 className="font-bold text-indigo-900">AI Tutor</h3>
                </div>
                
                <div className="min-h-[100px] text-sm text-slate-700 leading-relaxed mb-4 p-3 bg-white/50 rounded-lg border border-indigo-50/50">
                    {explanation || "Ask the AI to analyze this specific dataset to understand what the slope and correlation really mean in this context."}
                </div>

                <button 
                    onClick={handleAskAI}
                    disabled={loadingAI}
                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white rounded-lg font-medium transition-colors shadow-sm flex justify-center items-center gap-2"
                >
                    {loadingAI ? (
                        <>
                            <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                            Analyzing...
                        </>
                    ) : "Explain This Graph"}
                </button>
             </div>
        </div>
      </div>
    </div>
  );
};