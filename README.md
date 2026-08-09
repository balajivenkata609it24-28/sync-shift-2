# Grammora - Rural Women Entrepreneurship Marketplace

A digital platform empowering rural women entrepreneurs to sell their handmade products to a wider audience. This application connects artisans with customers, featuring an intuitive shopping experience and AI-powered tools for sellers.

## Features

### For Customers
- **Browse & Shop**: Explore a diverse range of products (Clothing, Home Decor, Art, etc.).
- **Search & Filter**: Easily find products by category or keyword.
- **Shopping Cart**: Manage items and view subtotal.
- **Secure Checkout**: Simulated checkout flow with shipping details.
- **Order Tracking**: Track order status (Placed, Packed, Shipped, Delivered) with a visual timeline.

### For Sellers
- **Seller Dashboard**: Overview of sales, orders, and active products.
- **Product Management**: Add, edit, and delete products.
- **AI-Powered Upload**:
    - **Image Recognition**: Automatically detects product category and tags.
    - **Caption Generation**: Creates engaging descriptions.
    - **Pricing Suggestion**: Recommends competitive pricing.
    - **Demand Prediction**: Forecasts market demand.
- **Order Management**: Process incoming orders (Pack, Ship, Deliver).

## Tech Stack
- **Frontend**: React (Vite)
- **Styling**: Tailwind CSS
- **Routing**: React Router DOM (v6)
- **Icons**: Lucide React
- **State Management**: Context API (Cart, Toasts)
- **Backend (Simulation)**: Firebase (Auth, Firestore, Storage) initialized stub, Mock Data services for AI and Orders.

## Getting Started

1.  **Clone the repository**
2.  **Install dependencies**:
    ```bash
    npm install
    ```
3.  **Run the development server**:
    ```bash
    npm run dev
    ```
4.  **Open in browser**: `http://localhost:5173`

## Project Structure
- `src/components`: Reusable UI components (Header, Footer, ProductCard, etc.).
- `src/pages`: Application pages (Customer & Seller flows).
- `src/context`: React Context for global state (Cart, Toasts).
- `src/services`: Mock services for AI, Orders, and Auth.
- `src/utils`: Helper functions and mock data.

## License
MIT
