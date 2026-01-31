
/**
 * Simple Price Service
 * Removed Gemini dependencies due to quota limits.
 * Now using public Binance API for real-time gold (PAXG).
 */

export const getBinanceGoldPrice = async () => {
  try {
    const response = await fetch('https://api.binance.com/api/v3/ticker/24hr?symbol=PAXGUSDT');
    if (!response.ok) throw new Error(`Binance API Error: ${response.status}`);
    const data = await response.json();
    return {
      currentPrice: parseFloat(data.lastPrice),
      high24h: parseFloat(data.highPrice),
      low24h: parseFloat(data.lowPrice),
      changePercent24h: parseFloat(data.priceChangePercent),
      source: 'Binance (PAXG)'
    };
  } catch (error) {
    console.warn("Binance API fetch failed", error);
    throw error;
  }
};
