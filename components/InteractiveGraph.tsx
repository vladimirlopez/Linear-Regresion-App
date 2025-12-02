import React, { useRef, useState, useEffect } from 'react';
import * as d3 from 'd3';
import { Point, LineParams } from '../types';

interface InteractiveGraphProps {
  points: Point[];
  setPoints?: (points: Point[]) => void;
  bestFitLine: LineParams | null;
  userLine?: { start: Point; end: Point }; // Defined by two handle points
  setUserLine?: (line: { start: Point; end: Point }) => void;
  isGameMode?: boolean;
  showResiduals?: boolean;
}

const MARGIN = { top: 30, right: 30, bottom: 40, left: 40 };
const WIDTH = 600;
const HEIGHT = 400;

export const InteractiveGraph: React.FC<InteractiveGraphProps> = ({
  points,
  setPoints,
  bestFitLine,
  userLine,
  setUserLine,
  isGameMode = false,
  showResiduals = false
}) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [draggingHandle, setDraggingHandle] = useState<'start' | 'end' | null>(null);

  // Scales
  const xScale = d3.scaleLinear().domain([0, 100]).range([MARGIN.left, WIDTH - MARGIN.right]);
  const yScale = d3.scaleLinear().domain([0, 100]).range([HEIGHT - MARGIN.bottom, MARGIN.top]);

  // Handle Point Dragging
  const handleMouseDownPoint = (id: string, e: React.MouseEvent) => {
    if (!setPoints || isGameMode) return;
    setDraggingId(id);
  };

  // Handle Line Handle Dragging
  const handleMouseDownHandle = (handle: 'start' | 'end', e: React.MouseEvent) => {
    if (!setUserLine) return;
    setDraggingHandle(handle);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!svgRef.current) return;
    const CTM = svgRef.current.getScreenCTM();
    if (!CTM) return;
    
    // Convert mouse position to SVG coordinates
    const svgX = (e.clientX - CTM.e) / CTM.a;
    const svgY = (e.clientY - CTM.f) / CTM.d;

    // Convert SVG coordinates to Data coordinates
    const dataX = Math.max(0, Math.min(100, xScale.invert(svgX)));
    const dataY = Math.max(0, Math.min(100, yScale.invert(svgY)));

    if (draggingId && setPoints) {
      setPoints(points.map(p => (p.id === draggingId ? { ...p, x: dataX, y: dataY } : p)));
    } else if (draggingHandle && userLine && setUserLine) {
      const newLine = { ...userLine };
      
      if (draggingHandle === 'start') {
        newLine.start = { ...newLine.start, x: dataX, y: dataY };
      } else {
        newLine.end = { ...newLine.end, x: dataX, y: dataY };
      }
      setUserLine(newLine);
    }
  };

  const handleMouseUp = () => {
    setDraggingId(null);
    setDraggingHandle(null);
  };

  // Generate ticks
  const xTicks = xScale.ticks(10);
  const yTicks = yScale.ticks(10);

  // Determine visibility of best fit line
  const showBestFit = bestFitLine && (!isGameMode || showResiduals);

  return (
    <div className="relative overflow-hidden rounded-lg bg-white shadow border border-slate-200 select-none">
      <svg
        ref={svgRef}
        width="100%"
        height="100%"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className="w-full h-auto cursor-crosshair touch-none"
      >
        {/* Grid Lines */}
        <g className="text-slate-100">
          {xTicks.map(t => (
            <line
              key={`grid-x-${t}`}
              x1={xScale(t)}
              y1={MARGIN.top}
              x2={xScale(t)}
              y2={HEIGHT - MARGIN.bottom}
              stroke="currentColor"
              strokeWidth="1"
            />
          ))}
          {yTicks.map(t => (
            <line
              key={`grid-y-${t}`}
              x1={MARGIN.left}
              y1={yScale(t)}
              x2={WIDTH - MARGIN.right}
              y2={yScale(t)}
              stroke="currentColor"
              strokeWidth="1"
            />
          ))}
        </g>

        {/* Axes */}
        <line
          x1={MARGIN.left}
          y1={HEIGHT - MARGIN.bottom}
          x2={WIDTH - MARGIN.right}
          y2={HEIGHT - MARGIN.bottom}
          stroke="#475569"
          strokeWidth="2"
        />
        <line
          x1={MARGIN.left}
          y1={HEIGHT - MARGIN.bottom}
          x2={MARGIN.left}
          y2={MARGIN.top}
          stroke="#475569"
          strokeWidth="2"
        />

        {/* Axis Labels */}
        {xTicks.map(t => (
          <text key={`x-${t}`} x={xScale(t)} y={HEIGHT - 10} textAnchor="middle" fontSize="10" fill="#64748b">
            {t}
          </text>
        ))}
        {yTicks.map(t => (
          <text key={`y-${t}`} x={MARGIN.left - 10} y={yScale(t) + 3} textAnchor="end" fontSize="10" fill="#64748b">
            {t}
          </text>
        ))}

        {/* Best Fit Line */}
        {showBestFit && bestFitLine && (
          <g>
            <line
              x1={xScale(0)}
              y1={yScale(bestFitLine.intercept)}
              x2={xScale(100)}
              y2={yScale(bestFitLine.slope * 100 + bestFitLine.intercept)}
              stroke="#2563eb"
              strokeWidth="3"
              strokeOpacity="0.8"
            />
             {/* Best Fit Equation Label */}
            <text 
                x={WIDTH - MARGIN.right - 10} 
                y={MARGIN.top + 20} 
                textAnchor="end" 
                className="text-sm font-mono font-bold"
                fill="#2563eb"
                fontSize="14"
            >
                y = {bestFitLine.slope.toFixed(2)}x + {bestFitLine.intercept.toFixed(2)}
            </text>
          </g>
        )}
        
        {/* Residual Lines (Visualization) */}
        {showResiduals && bestFitLine && points.map(p => {
             const yPred = bestFitLine.slope * p.x + bestFitLine.intercept;
             return (
                 <line 
                    key={`res-${p.id}`}
                    x1={xScale(p.x)}
                    y1={yScale(p.y)}
                    x2={xScale(p.x)}
                    y2={yScale(yPred)}
                    stroke="#ef4444"
                    strokeWidth="1.5"
                    strokeOpacity="0.5"
                    strokeDasharray="4,2"
                 />
             )
        })}

        {/* User Line (Game Mode) */}
        {userLine && (
          <g>
            <line
              x1={xScale(userLine.start.x)}
              y1={yScale(userLine.start.y)}
              x2={xScale(userLine.end.x)}
              y2={yScale(userLine.end.y)}
              stroke="#8b5cf6"
              strokeWidth="3"
            />
            {/* Drag Handles */}
            <circle
              cx={xScale(userLine.start.x)}
              cy={yScale(userLine.start.y)}
              r="8"
              fill="#8b5cf6"
              stroke="white"
              strokeWidth="2"
              className="cursor-move hover:scale-110 transition-transform"
              onMouseDown={(e) => handleMouseDownHandle('start', e)}
            />
            <circle
              cx={xScale(userLine.end.x)}
              cy={yScale(userLine.end.y)}
              r="8"
              fill="#8b5cf6"
              stroke="white"
              strokeWidth="2"
              className="cursor-move hover:scale-110 transition-transform"
              onMouseDown={(e) => handleMouseDownHandle('end', e)}
            />
            {/* User Line Equation Label (Optional, for feedback) */}
            <text 
                x={WIDTH - MARGIN.right - 10} 
                y={MARGIN.top + 40} 
                textAnchor="end" 
                className="text-sm font-mono font-bold"
                fill="#8b5cf6"
                fontSize="14"
            >
                My Line
            </text>
          </g>
        )}

        {/* Data Points */}
        {points.map((p) => (
          <g
            key={p.id}
            transform={`translate(${xScale(p.x)}, ${yScale(p.y)})`}
            onMouseDown={(e) => handleMouseDownPoint(p.id, e)}
            className={!isGameMode ? "cursor-move" : ""}
            style={{ filter: 'drop-shadow(0px 1px 2px rgba(0,0,0,0.1))' }}
          >
            {/* Larger invisible hit area */}
            <circle r="12" fill="transparent" />
            
            {/* Visible Point */}
            <circle
              r="6"
              fill="#3b82f6" 
              stroke="white"
              strokeWidth="2"
              className={`transition-all duration-200 ease-out ${
                draggingId === p.id ? 'fill-blue-700 scale-125' : 'hover:fill-blue-500 hover:scale-110'
              }`}
            />
          </g>
        ))}
      </svg>
    </div>
  );
};