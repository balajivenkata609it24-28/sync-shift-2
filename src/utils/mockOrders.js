export const mockOrders = [
    {
        id: 'ORD-1001',
        date: '2024-02-20',
        customerId: 'cust1',
        customerName: 'Rahul Kumar',
        sellerId: 'seller1',
        items: [
            { id: 1, name: 'Handwoven Cotton Saree', price: 1500, quantity: 1, image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&q=80&w=800' }
        ],
        total: 1500,
        status: 'Pending',
        shippingAddress: '123, Green Park, New Delhi',
        timeline: [
            { status: 'Placed', date: '2024-02-20 10:00 AM' }
        ]
    },
    {
        id: 'ORD-1002',
        date: '2024-02-19',
        customerId: 'cust1',
        customerName: 'Rahul Kumar',
        sellerId: 'seller1',
        items: [
            { id: 2, name: 'Terracotta Vase', price: 800, quantity: 2, image: 'https://images.unsplash.com/photo-1578749556935-ef38ab034c6c?auto=format&fit=crop&q=80&w=800' }
        ],
        total: 1600,
        status: 'Shipped',
        shippingAddress: '123, Green Park, New Delhi',
        timeline: [
            { status: 'Placed', date: '2024-02-19 02:00 PM' },
            { status: 'Packed', date: '2024-02-19 06:00 PM' },
            { status: 'Shipped', date: '2024-02-20 09:00 AM' }
        ]
    },
    {
        id: 'ORD-1003',
        date: '2024-02-18',
        customerId: 'cust2',
        customerName: 'Priya Singh',
        sellerId: 'seller1',
        items: [
            { id: 3, name: 'Bamboo Basket Set', price: 600, quantity: 1, image: 'https://images.unsplash.com/photo-1596464817106-92f75661b046?auto=format&fit=crop&q=80&w=800' }
        ],
        total: 600,
        status: 'Delivered',
        shippingAddress: '456, Blue Ridge, Pune',
        timeline: [
            { status: 'Placed', date: '2024-02-18 11:30 AM' },
            { status: 'Packed', date: '2024-02-18 04:00 PM' },
            { status: 'Shipped', date: '2024-02-19 10:00 AM' },
            { status: 'Delivered', date: '2024-02-20 01:00 PM' }
        ]
    }
];
