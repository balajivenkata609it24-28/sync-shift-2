import { fetchLiveMandiPrices } from './mandiService';

// Simulation delay for local data
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Mock Data for Categories not in Agmarknet (Woods, Handicrafts)
const fallbackCommodities = [
    { id: 'teak', name: 'Teak Wood', price: 4500, unit: 'Cubic Foot', trend: 'Rising', region: 'Kerala', lastUpdated: new Date().toISOString(), source: 'Local' },
    { id: 'rosewood', name: 'Rosewood', price: 6200, unit: 'Cubic Foot', trend: 'Stable', region: 'Karnataka', lastUpdated: new Date().toISOString(), source: 'Local' },
    { id: 'sandalwood', name: 'Sandalwood', price: 15000, unit: 'KG', trend: 'Rising', region: 'Andhra Pradesh', lastUpdated: new Date().toISOString(), source: 'Local' },
    { id: 'terracotta', name: 'Terracotta Clay', price: 40, unit: 'KG', trend: 'Stable', region: 'West Bengal', lastUpdated: new Date().toISOString(), source: 'Local' },
    { id: 'bamboo', name: 'Raw Bamboo', price: 250, unit: 'Bundle', trend: 'Rising', region: 'Assam', lastUpdated: new Date().toISOString(), source: 'Local' },
    { id: 'honey', name: 'Organic Honey', price: 450, unit: 'KG', trend: 'Rising', region: 'Uttarakhand', lastUpdated: new Date().toISOString(), source: 'Local' }
];

export const getLatestCommodityPrices = async () => {
    // Attempt to fetch live data from Government API
    const liveData = await fetchLiveMandiPrices();

    if (liveData && liveData.length > 0) {
        // combine live Mandi data with our local specialty items
        return [...liveData, ...fallbackCommodities];
    }

    // Fallback if API key missing or error
    await delay(500);
    return fallbackCommodities;
};

export const getMarketInsights = async () => {
    const livePrices = await getLatestCommodityPrices();
    const topGainer = livePrices.find(c => c.trend === 'Rising' || c.trend === 'Live') || livePrices[0];

    return {
        news: [
            { id: 1, title: "Agmarknet reports steady arrivals in southern mandis", source: "Market Watch", date: new Date().toISOString().split('T')[0], summary: "Wholesale prices for essential spices remain stable amidst supply chain improvements." },
            { id: 2, title: "Export demand for Indian Teak Wood rises", source: "Green Trade", date: new Date().toISOString().split('T')[0], summary: "High quality timber from Kerala seeing increased interest from UAE and UK markets." }
        ],
        topGainer: topGainer,
        marketSentiment: "Bullish on textiles and timber; stable outlook for spices.",
        source: livePrices.some(c => c.source === 'Agmarknet') ? 'Official Agmarknet' : 'Local Precision Data'
    };
};
