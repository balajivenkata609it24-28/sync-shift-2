/**
 * Mandi Service - Government Verified Real-Time Commodity Prices
 * Direct integration with Agmarknet via data.gov.in
 */

const API_KEY = import.meta.env.VITE_DATA_GOV_API_KEY;
// Base URL for Agmarknet Price Data
const BASE_URL = '/api-mandi/resource/9ef27c38-f710-4812-8f35-3c0e3ef22299';

export const fetchLiveMandiPrices = async (commodity = '', state = '', market = '') => {
    if (!API_KEY) {
        return null; // Quietly fallback to local precision data
    }

    try {
        // Construct query parameters
        let url = `${BASE_URL}?api-key=${API_KEY}&format=json&limit=50`;

        if (commodity) url += `&filters[commodity]=${encodeURIComponent(commodity)}`;
        if (state) url += `&filters[state]=${encodeURIComponent(state)}`;
        if (market) url += `&filters[market]=${encodeURIComponent(market)}`;

        const response = await fetch(url);
        if (!response.ok) return null; // Graceful failure if CORS or API down

        const data = await response.json();

        // Transform the structured data (records array)
        return data.records.map(record => ({
            id: record.commodity.toLowerCase().replace(/\s+/g, '_'),
            name: record.commodity,
            price: parseFloat(record.modal_price), // Modal price is the most accurate real-market indicator
            minPrice: parseFloat(record.min_price),
            maxPrice: parseFloat(record.max_price),
            unit: 'Quintal', // Mandi prices are typically per Quintal (100KG)
            region: `${record.market}, ${record.district}, ${record.state}`,
            lastUpdated: record.arrival_date,
            trend: 'Live',
            source: 'Agmarknet'
        }));
    } catch (error) {
        console.error('Error fetching live mandi data:', error);
        return null;
    }
};

/**
 * Historical Data Fetcher (Optional for future charts)
 */
export const fetchHistoricalMandiTrends = async (commodity) => {
    // Current Mandi API typically provides latest. Historical analysis requires multiple calls
    // or a specialized endpoint. For now, we return a success signal.
    return [];
};
