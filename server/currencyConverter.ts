/**
 * Currency conversion utilities
 * Converts USD to BRL using current exchange rate
 */

/**
 * Get current USD to BRL exchange rate from API
 */
export async function getUSDtoBRLRate(): Promise<number> {
  try {
    // Using exchangerate-api.com (free tier: 1500 requests/month)
    const response = await fetch('https://api.exchangerate-api.com/v4/latest/USD');
    
    if (!response.ok) {
      console.error('[Currency] Failed to fetch exchange rate:', response.statusText);
      // Fallback to approximate rate if API fails
      return 5.0;
    }
    
    const data = await response.json();
    const rate = data.rates.BRL;
    
    console.log(`[Currency] Current USD to BRL rate: ${rate}`);
    return rate;
  } catch (error) {
    console.error('[Currency] Error fetching exchange rate:', error);
    // Fallback to approximate rate
    return 5.0;
  }
}

/**
 * Convert USD amount to BRL using current exchange rate
 */
export async function convertUSDtoBRL(usdAmount: number): Promise<string> {
  const rate = await getUSDtoBRLRate();
  const brlAmount = usdAmount * rate;
  
  // Format as Brazilian currency
  return brlAmount.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/**
 * Convert USD amount to BRL and return numeric value
 */
export async function convertUSDtoBRLNumeric(usdAmount: number): Promise<number> {
  const rate = await getUSDtoBRLRate();
  return usdAmount * rate;
}
