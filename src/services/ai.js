import { HfInference } from "@huggingface/inference";
import { getLatestCommodityPrices, getMarketInsights } from './commodityPrice';

const getHf = () => {
    const apiKey = import.meta.env.VITE_HUGGINGFACE_API_KEY;
    if (!apiKey || apiKey.includes('your_huggingface_token')) {
        throw new Error("MISSING_HF_KEY: Hugging Face API key is missing in .env file.");
    }
    return new HfInference(apiKey);
};

export const analyzeImage = async (imageFile) => {
    const hf = getHf();
    const rawFilename = imageFile.name || 'product.jpg';
    const isNumeric = /^\d+$/.test(rawFilename.split('.')[0]);
    const nameHint = isNumeric ? "" : rawFilename;

    const vqaQuestions = [
        { key: "item", q: "What is the primary product in this image? Give a one-word answer (e.g. Rice, Saree, Pot, Basket, Spice)." },
        { key: "material", q: "What is this made of? (e.g. Bamboo, Silk, Clay, Cotton, Wood)." },
        { key: "details", q: "Are there any colors or patterns? (e.g. Yellow, Red, Woven, Painted)." }
    ];

    let vqaAnswers = {};
    let labels = [];

    console.group("🏺 Alli-Pro Level 5 Revision: Specialist Detection");
    console.log("Input:", rawFilename);

    try {
        // 1. Visual Prompting with backup
        for (const prompt of vqaQuestions) {
            try {
                const result = await hf.visualQuestionAnswering({
                    model: "Salesforce/blip-vqa-base",
                    inputs: { image: imageFile, question: prompt.q }
                }, { wait_for_model: true });
                if (result && result.answer) vqaAnswers[prompt.key] = result.answer;
            } catch (e) {
                console.warn(`VQA Error (${prompt.key}):`, e.message);
            }
        }

        // 2. Multi-Model Classification as fallback
        const CLASSIFIERS = ["google/vit-base-patch16-224", "microsoft/resnet-50"];
        for (const modelId of CLASSIFIERS) {
            try {
                const res = await hf.imageClassification({ data: imageFile, model: modelId }, { wait_for_model: true });
                if (res && res.length > 0) {
                    labels = res.slice(0, 5).map(r => r.label);
                    break;
                }
            } catch (e) { }
        }

        // 3. Mistral Synthesis
        const context = `
            Main Item Guess: ${vqaAnswers.item || "Unknown"}
            Material: ${vqaAnswers.material || "Natural"}
            Details: ${vqaAnswers.details || "Handmade"}
            Labels: ${labels.join(", ")}
            Hint: ${nameHint}
        `;

        const prompt = `
            Act as an Indian E-commerce Specialist for rural and artisan products.
            Based on these vision clues: ${context}
            Identify the product variety (e.g. 'Lakadong Turmeric', 'Kondapalli Toys', 'Sambalpuri Saree').
            
            IMPORTANT: Suggest a REALISTIC and AFFORDABLE price in Indian Rupees (₹) that a rural artisan would charge.
            Typical price ranges for reference:
            - Food items (rice, spices, honey, oil): ₹50 to ₹500
            - Small handicrafts (pots, baskets, toys): ₹100 to ₹800
            - Clothing/textiles (sarees, fabrics): ₹300 to ₹2000
            - Jewelry/accessories: ₹100 to ₹1000
            - Home decor (large items): ₹200 to ₹1500
            
            Return ONLY a JSON object:
            {
                "name": "A unique, creative name (DO NOT use 'Handcrafted Rural Masterpiece')",
                "category": "Clothing|Home Decor|Food|Accessories|Art",
                "description": "2 sentences describing its artisanal value.",
                "suggestedPrice": 250,
                "tags": ["handmade", "authentic"]
            }
        `;

        const mistralRes = await hf.textGeneration({
            model: "mistralai/Mistral-7B-Instruct-v0.3",
            inputs: `[INST] ${prompt} [/INST]`,
            parameters: { max_new_tokens: 500, return_full_text: false }
        }, { wait_for_model: true });

        const jsonMatch = mistralRes.generated_text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            const result = JSON.parse(jsonMatch[0]);
            console.log("✅ Specialist Success:", result);
            console.groupEnd();
            return result;
        }

    } catch (error) {
        console.error("Pipeline Error:", error);
    }

    console.groupEnd();
    // THE "NO REPEAT" ULTRA FALLBACK
    return ultraResilientFallback(nameHint, vqaAnswers, labels);
};

export const generateProductDescription = (name, category, vqa = {}) => {
    const itemName = name || 'Artisan Craft';
    const material = vqa.material ? `made from ${vqa.material}` : 'crafted with natural materials';
    const details = vqa.details ? `, featuring ${vqa.details}` : '';

    switch (category) {
        case 'Food':
            return `100% natural, farm-fresh ${itemName} ${material} sourced directly from rural artisans. Prepared using traditional chemical-free methods to preserve rich natural flavor, authentic aroma, and wholesome nutrition.`;
        case 'Home Decor':
            return `Beautifully handcrafted ${itemName} ${material}${details}. Skillfully created by rural artisans to bring timeless traditional aesthetics, natural warmth, and rustic elegance to your living space.`;
        case 'Clothing':
            return `Authentic handloom ${itemName} ${material}${details}. Woven by master artisans with soft, breathable fabric and intricate traditional patterns for exceptional comfort and lasting style.`;
        case 'Art':
            return `Exquisite handcrafted ${itemName} ${material}${details}. Individually sculpted and detailed by skilled heritage artisans, showcasing the soul of traditional Indian art and craftsmanship.`;
        case 'Accessories':
            return `Intricately designed ${itemName} ${material}${details}. Handcrafted with care and attention to detail, making it a unique, durable, and stylish accessory celebrating traditional rural art.`;
        default:
            return `Individually crafted ${itemName} ${material}${details}, representing authentic Indian rural craftsmanship, sustainable living, and cultural heritage.`;
    }
};

const ultraResilientFallback = (filename, vqa, labels) => {
    const text = `${filename} ${vqa.item || ""} ${vqa.material || ""} ${labels.join(" ")}`.toLowerCase();

    // Massive Keyword Dictionary
    const dictionary = [
        { keys: ['rice', 'paddy', 'grain', 'basmati'], name: 'Organic Aromatic Rice', category: 'Food' },
        { keys: ['bamboo', 'cane', 'wicker', 'basket'], name: 'Handwoven Bamboo Craft', category: 'Home Decor' },
        { keys: ['saree', 'silk', 'fabric', 'dress', 'cotton'], name: 'Traditional Handloom Textile', category: 'Clothing' },
        { keys: ['turmeric', 'spice', 'powder', 'chili', 'masala', 'yellow'], name: 'Farm-Fresh Ground Spices', category: 'Food' },
        { keys: ['pot', 'clay', 'mud', 'vase', 'terracotta'], name: 'Terracotta Earthware', category: 'Art' },
        { keys: ['honey', 'syrup', 'bottle'], name: 'Pure Forest Honey', category: 'Food' },
        { keys: ['jewelry', 'bangle', 'bead', 'necklace', 'earring', 'anklet'], name: 'Artisan Tribal Jewelry', category: 'Accessories' },
        { keys: ['wood', 'carving', 'statue', 'toy', 'figure'], name: 'Hand-Carved Wooden Art', category: 'Home Decor' },
        { keys: ['basket', 'mat', 'furniture'], name: 'Handwoven Bamboo Craft', category: 'Home Decor' },
        { keys: ['clay', 'mud', 'sculpture'], name: 'Terracotta Earthware', category: 'Art' },
        { keys: ['seed', 'nut', 'oil', 'organic', 'natural'], name: 'Organic Cold-Pressed Oil', category: 'Food' },
        { keys: ['soap', 'herb', 'essence'], name: 'Handmade Herbal Product', category: 'Accessories' }
    ];

    const match = dictionary.find(entry => entry.keys.some(k => text.includes(k)));

    const finalCategory = match ? match.category : "Art";
    const finalName = match ? match.name : `Handcrafted ${finalCategory} Piece`;
    const suffix = !match ? ` (ID: ${Math.floor(Math.random() * 1000)})` : "";

    // Category-specific realistic pricing for rural products
    const categoryPricing = {
        'Food': { base: 150, min: 50, max: 500 },
        'Art': { base: 350, min: 100, max: 800 },
        'Home Decor': { base: 400, min: 150, max: 1200 },
        'Clothing': { base: 500, min: 200, max: 1500 },
        'Accessories': { base: 250, min: 100, max: 800 }
    };

    const pricing = categoryPricing[finalCategory] || { base: 200, min: 80, max: 600 };
    // Add slight variation so price feels organic
    const suggestedPrice = pricing.base + Math.floor(Math.random() * (pricing.max - pricing.base) * 0.3);
    const fullName = finalName + suffix;

    return {
        name: fullName,
        category: finalCategory,
        description: generateProductDescription(fullName, finalCategory, vqa),
        suggestedPrice: suggestedPrice,
        tags: ["handmade", "rural-india", "authentic"]
    };
};

export const chatWithAI = async (message, type = 'text') => {
    try {
        const hf = getHf();
        const commodities = await getLatestCommodityPrices();
        const marketContext = commodities.map(c => `- ${c.name}: ₹${c.price}/${c.unit}`).join('\n');

        const systemMessage = `You are "Alli-Pro", a highly efficient and supportive business assistant for rural Indian women entrepreneurs.
Your goal is to provide actionable, professional, and culturally sensitive advice on:
- Pricing strategies (using provided market data)
- Marketing and social media captions
- Shipping and packaging fragile handmade items
- Business growth and community building

Current Market Prices for Context:
${marketContext}

Guidelines:
1. Be concise and professional.
2. Use bullet points for readability.
3. If asked about prices, refer to the provided market data.
4. Encourage sustainable and traditional crafting methods.`;

        const response = await hf.chatCompletion({
            model: "meta-llama/Llama-3.2-3B-Instruct",
            messages: [
                { role: "system", content: systemMessage },
                { role: "user", content: message }
            ],
            max_tokens: 500,
            temperature: 0.7
        });

        return response.choices[0].message.content;
    } catch (error) {
        console.error("AI Assistant Error:", error);
        return `I'm having a slight connection issue: ${error.message}. Please try again in a moment.`;
    }
};

export const predictDemand = async (category) => ({
    score: 95,
    level: 'High',
    trend: 'Rising',
    bg: 'bg-green-50',
    color: 'text-green-800',
    message: 'High demand for specialized artisan items!'
});

export const generateCaption = async (category, tags) => `Beautifully handmade ${category || 'item'}.`;
export const suggestPrice = async (category) => {
    const categoryPricing = {
        'Food': { suggested: 150, min: 50, max: 500 },
        'Art': { suggested: 350, min: 100, max: 800 },
        'Home Decor': { suggested: 400, min: 150, max: 1200 },
        'Clothing': { suggested: 500, min: 200, max: 1500 },
        'Accessories': { suggested: 250, min: 100, max: 800 }
    };
    return categoryPricing[category] || { suggested: 200, min: 80, max: 600 };
};
