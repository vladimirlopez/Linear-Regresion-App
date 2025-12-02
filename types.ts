export interface Point {
  id: string;
  x: number;
  y: number;
}

export interface LineParams {
  slope: number;
  intercept: number;
}

export interface RegressionResult extends LineParams {
  rSquared: number;
}

export interface GameScenario {
  title: string;
  xLabel: string;
  yLabel: string;
  description: string;
}
