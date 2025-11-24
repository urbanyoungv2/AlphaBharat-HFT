import { Tick } from '../types';

export interface IndicatorValue {
  time: number;
  value: number;
}

export class IndicatorService {
  /**
   * Calculates the Simple Moving Average (SMA)
   * @param data Array of ticks
   * @param period Number of periods to average
   * @returns Array of IndicatorValue
   */
  static calculateSMA(data: Tick[], period: number): IndicatorValue[] {
    if (data.length < period) return [];

    const smaValues: IndicatorValue[] = [];
    for (let i = period - 1; i < data.length; i++) {
      const slice = data.slice(i - period + 1, i + 1);
      const sum = slice.reduce((acc, tick) => acc + tick.price, 0);
      const avg = sum / period;
      smaValues.push({
        time: data[i].timestamp,
        value: avg
      });
    }
    return smaValues;
  }

  /**
   * Calculates the Relative Strength Index (RSI)
   * @param data Array of ticks
   * @param period Period for RSI (typically 14)
   * @returns Array of IndicatorValue
   */
  static calculateRSI(data: Tick[], period: number = 14): IndicatorValue[] {
    if (data.length <= period) return [];

    const rsiValues: IndicatorValue[] = [];

    // Calculate initial average gain/loss
    let sumGain = 0;
    let sumLoss = 0;

    for (let i = 1; i <= period; i++) {
      const change = data[i].price - data[i - 1].price;
      if (change > 0) sumGain += change;
      else sumLoss += Math.abs(change);
    }

    let avgGain = sumGain / period;
    let avgLoss = sumLoss / period;

    // RSI calculation for subsequent points
    for (let i = period + 1; i < data.length; i++) {
      const change = data[i].price - data[i - 1].price;
      const currentGain = change > 0 ? change : 0;
      const currentLoss = change < 0 ? Math.abs(change) : 0;

      // Smoothed averages
      avgGain = ((avgGain * (period - 1)) + currentGain) / period;
      avgLoss = ((avgLoss * (period - 1)) + currentLoss) / period;

      let rs = 0;
      if (avgLoss !== 0) {
        rs = avgGain / avgLoss;
      } else {
        rs = avgGain === 0 ? 0 : 100; // If loss is 0 and gain > 0, RSI is 100
      }

      const rsi = 100 - (100 / (1 + rs));

      rsiValues.push({
        time: data[i].timestamp,
        value: rsi
      });
    }

    return rsiValues;
  }
}
