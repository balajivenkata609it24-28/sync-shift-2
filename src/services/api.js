import { products as initialProducts } from '../utils/mockData.js';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

// Helper functions for LocalStorage fallback
const STORAGE_KEYS = {
    PRODUCTS: 'syncshift_local_products',
    ORDERS: 'syncshift_local_orders',
    SELLERS: 'syncshift_local_sellers'
};

const getStoredItems = (key, defaultItems = []) => {
    try {
        const stored = localStorage.getItem(key);
        if (!stored) {
            localStorage.setItem(key, JSON.stringify(defaultItems));
            return defaultItems;
        }
        return JSON.parse(stored);
    } catch {
        return defaultItems;
    }
};

const saveStoredItems = (key, items) => {
    try {
        localStorage.setItem(key, JSON.stringify(items));
    } catch (e) {
        console.warn('LocalStorage save error:', e);
    }
};

const request = async (url, options = {}) => {
    const response = await fetch(`${API_BASE_URL}${url}`, {
        headers: {
            'Content-Type': 'application/json',
            ...options.headers,
        },
        ...options,
    });
    if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.message || `Request failed with status ${response.status}`);
    }
    return response.json();
};

export const api = {
    // Products API with automatic offline / LocalStorage fallback
    products: {
        getAll: async (sellerId) => {
            const url = sellerId ? `/products?sellerId=${sellerId}` : '/products';
            try {
                const data = await request(url);
                if (Array.isArray(data) && data.length > 0) {
                    saveStoredItems(STORAGE_KEYS.PRODUCTS, data);
                    return data;
                }
            } catch (e) {
                console.warn('Backend products fetch failed, using local storage fallback:', e.message);
            }
            const localProducts = getStoredItems(STORAGE_KEYS.PRODUCTS, initialProducts);
            if (sellerId) {
                return localProducts.filter(p => p.sellerId === sellerId || p.sellerId === 'anonymous_seller' || !p.sellerId);
            }
            return localProducts;
        },

        getById: async (id) => {
            try {
                return await request(`/products/${id}`);
            } catch (e) {
                console.warn(`Backend fetch by ID (${id}) failed, checking local storage:`, e.message);
                const localProducts = getStoredItems(STORAGE_KEYS.PRODUCTS, initialProducts);
                const found = localProducts.find(p => String(p.id) === String(id) || String(p._id) === String(id));
                if (found) return found;
                throw new Error('Product not found');
            }
        },

        create: async (data) => {
            try {
                const result = await request('/products', { method: 'POST', body: JSON.stringify(data) });
                const currentLocal = getStoredItems(STORAGE_KEYS.PRODUCTS, initialProducts);
                saveStoredItems(STORAGE_KEYS.PRODUCTS, [result, ...currentLocal]);
                return result;
            } catch (e) {
                console.warn('Backend product creation failed, storing in local fallback:', e.message);
                const localProducts = getStoredItems(STORAGE_KEYS.PRODUCTS, initialProducts);
                const newProduct = {
                    id: 'local_' + Date.now(),
                    ...data,
                    status: 'active',
                    createdAt: new Date().toISOString()
                };
                const updatedList = [newProduct, ...localProducts];
                saveStoredItems(STORAGE_KEYS.PRODUCTS, updatedList);
                return newProduct;
            }
        },

        update: async (id, data) => {
            try {
                const result = await request(`/products/${id}`, { method: 'PUT', body: JSON.stringify(data) });
                const localProducts = getStoredItems(STORAGE_KEYS.PRODUCTS, initialProducts);
                const updated = localProducts.map(p => (String(p.id) === String(id) || String(p._id) === String(id)) ? { ...p, ...result } : p);
                saveStoredItems(STORAGE_KEYS.PRODUCTS, updated);
                return result;
            } catch (e) {
                console.warn(`Backend update (${id}) failed, updating local storage:`, e.message);
                const localProducts = getStoredItems(STORAGE_KEYS.PRODUCTS, initialProducts);
                let updatedProduct = null;
                const updatedList = localProducts.map(p => {
                    if (String(p.id) === String(id) || String(p._id) === String(id)) {
                        updatedProduct = { ...p, ...data };
                        return updatedProduct;
                    }
                    return p;
                });
                saveStoredItems(STORAGE_KEYS.PRODUCTS, updatedList);
                return updatedProduct || { id, ...data };
            }
        },

        delete: async (id) => {
            try {
                await request(`/products/${id}`, { method: 'DELETE' });
            } catch (e) {
                console.warn(`Backend delete (${id}) failed, removing from local storage:`, e.message);
            }
            const localProducts = getStoredItems(STORAGE_KEYS.PRODUCTS, initialProducts);
            const filtered = localProducts.filter(p => String(p.id) !== String(id) && String(p._id) !== String(id));
            saveStoredItems(STORAGE_KEYS.PRODUCTS, filtered);
            return { message: 'Deleted successfully' };
        },
    },

    // Orders API with fallback
    orders: {
        getSellerOrders: async (sellerId) => {
            try {
                return await request(`/orders?sellerId=${sellerId}`);
            } catch (e) {
                const localOrders = getStoredItems(STORAGE_KEYS.ORDERS, []);
                return localOrders.filter(o => o.items?.some(i => i.sellerId === sellerId) || o.sellerId === sellerId);
            }
        },
        getCustomerOrders: async (customerId) => {
            try {
                return await request(`/orders?customerId=${customerId}`);
            } catch (e) {
                const localOrders = getStoredItems(STORAGE_KEYS.ORDERS, []);
                return localOrders.filter(o => o.customerId === customerId);
            }
        },
        getById: async (id) => {
            try {
                return await request(`/orders/${id}`);
            } catch (e) {
                const localOrders = getStoredItems(STORAGE_KEYS.ORDERS, []);
                return localOrders.find(o => String(o.id) === String(id)) || null;
            }
        },
        create: async (data) => {
            let newOrder = null;
            try {
                newOrder = await request('/orders', { method: 'POST', body: JSON.stringify(data) });
            } catch (e) {
                newOrder = {
                    id: 'ord_' + Date.now(),
                    ...data,
                    status: data.status || 'Pending',
                    createdAt: new Date().toISOString()
                };
            }
            const localOrders = getStoredItems(STORAGE_KEYS.ORDERS, []);
            saveStoredItems(STORAGE_KEYS.ORDERS, [newOrder, ...localOrders]);
            return newOrder;
        },
        update: async (id, data) => {
            try {
                await request(`/orders/${id}`, { method: 'PUT', body: JSON.stringify(data) });
            } catch (e) { }
            const localOrders = getStoredItems(STORAGE_KEYS.ORDERS, []);
            const updated = localOrders.map(o => String(o.id) === String(id) ? { ...o, ...data } : o);
            saveStoredItems(STORAGE_KEYS.ORDERS, updated);
            return { id, ...data };
        },
    },

    // Sellers API with fallback
    sellers: {
        getByUid: async (uid) => {
            try {
                return await request(`/sellers/${uid}`);
            } catch (e) {
                const sellers = getStoredItems(STORAGE_KEYS.SELLERS, []);
                return sellers.find(s => s.uid === uid) || null;
            }
        },
        createOrUpdate: async (data) => {
            let result = null;
            try {
                result = await request('/sellers', { method: 'POST', body: JSON.stringify(data) });
            } catch (e) {
                result = { id: 'seller_' + Date.now(), ...data };
            }
            const sellers = getStoredItems(STORAGE_KEYS.SELLERS, []);
            const filtered = sellers.filter(s => s.uid !== data.uid);
            saveStoredItems(STORAGE_KEYS.SELLERS, [result, ...filtered]);
            return result;
        },
        update: async (uid, data) => {
            try {
                await request(`/sellers/${uid}`, { method: 'PUT', body: JSON.stringify(data) });
            } catch (e) { }
            const sellers = getStoredItems(STORAGE_KEYS.SELLERS, []);
            const updated = sellers.map(s => s.uid === uid ? { ...s, ...data } : s);
            saveStoredItems(STORAGE_KEYS.SELLERS, updated);
            return { uid, ...data };
        },
    }
};
