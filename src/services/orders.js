import { api } from './api';

export const getSellerOrders = async (sellerId) => {
    try {
        return await api.orders.getSellerOrders(sellerId);
    } catch (error) {
        console.error("Error fetching seller orders:", error);
        return [];
    }
};

export const getCustomerOrders = async (customerId) => {
    try {
        return await api.orders.getCustomerOrders(customerId);
    } catch (error) {
        console.error("Error fetching customer orders:", error);
        return [];
    }
};

export const updateOrderStatus = async (orderId, newStatus) => {
    try {
        return await api.orders.update(orderId, { status: newStatus });
    } catch (error) {
        console.error("Error updating order status:", error);
        throw error;
    }
};

export const getOrderById = async (orderId) => {
    try {
        return await api.orders.getById(orderId);
    } catch (error) {
        console.error("Error fetching order by ID:", error);
        return null;
    }
};

