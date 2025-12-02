import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { Point, LineParams } from '../types';

interface ResidualsChartProps {
  points: Point[];
  line: LineParams;
}

export const ResidualsChart: React.FC<ResidualsChartProps> = ({ points, line }) => {
  const data = points.map((p, i) => {
    const predictedY = line.slope * p.x + line.intercept;
    const residual = p.y - predictedY;
    return {
      name: `P${i + 1}`,
      residual: parseFloat(residual.toFixed(2)),
      x: p.x
    };
  }).sort((a, b) => a.x - b.x);

  return (
    <div className="w-full h-64 bg-white p-4 rounded-lg shadow border border-slate-200">
      <h3 className="text-sm font-semibold text-slate-500 mb-2">Residuals (Errors)</h3>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="name" tick={{ fontSize: 10 }} />
          <YAxis tick={{ fontSize: 10 }} />
          <Tooltip 
            contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            cursor={{fill: '#f1f5f9'}}
          />
          <ReferenceLine y={0} stroke="#000" />
          <Bar dataKey="residual" fill="#ef4444" radius={[2, 2, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
