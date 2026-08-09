const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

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
    // Products API
    products: {
        getAll: (sellerId) => {
            const url = sellerId ? `/products?sellerId=${sellerId}` : '/products';
            return request(url);
        },
        getById: (id) => request(`/products/${id}`),
        create: (data) => request('/products', { method: 'POST', body: JSON.stringify(data) }),
        update: (id, data) => request(`/products/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
        delete: (id) => request(`/products/${id}`, { method: 'DELETE' }),
    },
    // Orders API
    orders: {
        getSellerOrders: (sellerId) => request(`/orders?sellerId=${sellerId}`),
        getCustomerOrders: (customerId) => request(`/orders?customerId=${customerId}`),
        getById: (id) => request(`/orders/${id}`),
        create: (data) => request('/orders', { method: 'POST', body: JSON.stringify(data) }),
        update: (id, data) => request(`/orders/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    },
    // Sellers API
    sellers: {
        getByUid: (uid) => request(`/sellers/${uid}`),
        createOrUpdate: (data) => request('/sellers', { method: 'POST', body: JSON.stringify(data) }),
        update: (uid, data) => request(`/sellers/${uid}`, { method: 'PUT', body: JSON.stringify(data) }),
    }
};
