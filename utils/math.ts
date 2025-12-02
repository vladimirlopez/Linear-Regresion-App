import { Point, RegressionResult } from '../types';

export const generateId = () => Math.random().toString(36).substr(2, 9);

export const calculateRegression = (points: Point[]): RegressionResult => {
  const n = points.length;
  if (n < 2) {
    return { slope: 0, intercept: 0, rSquared: 0 };
  }

  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumXX = 0;
  let sumYY = 0;

  for (const p of points) {
    sumX += p.x;
    sumY += p.y;
    sumXY += p.x * p.y;
    sumXX += p.x * p.x;
    sumYY += p.y * p.y;
  }

  const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;

  // R-squared calculation
  const yMean = sumY / n;
  let ssTot = 0;
  let ssRes = 0;

  for (const p of points) {
    const yPred = slope * p.x + intercept;
    ssTot += Math.pow(p.y - yMean, 2);
    ssRes += Math.pow(p.y - yPred, 2);
  }

  const rSquared = ssTot === 0 ? 0 : 1 - (ssRes / ssTot);

  return { slope: isNaN(slope) ? 0 : slope, intercept: isNaN(intercept) ? 0 : intercept, rSquared };
};

export const predictY = (x: number, m: number, b: number) => m * x + b;

export const generateRandomPoints = (count: number, variance: number = 20): Point[] => {
  const points: Point[] = [];
  // Random trend
  const slope = (Math.random() - 0.5) * 4; // -2 to 2
  const intercept = 10 + Math.random() * 30; // 10 to 40

  for (let i = 0; i < count; i++) {
    const x = Math.floor(Math.random() * 90) + 5; // 5 to 95
    const noise = (Math.random() - 0.5) * variance;
    const y = Math.max(0, Math.min(100, slope * x + intercept + noise));
    points.push({ id: generateId(), x, y });
  }
  return points;
};
