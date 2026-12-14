export const OFFICIAL_RATE_CODE = 'OFFICIAL_USD_NIO';

/** Buy and sell are two series: FX_EUR_BUY and FX_EUR_SELL. */
export const currencySeriesCode = (currency: string, side: 'BUY' | 'SELL') =>
  `FX_${currency}_${side}`;
