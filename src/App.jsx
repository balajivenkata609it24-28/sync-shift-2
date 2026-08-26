import { Routes, Route } from 'react-router-dom';
import Landing from './pages/Landing';
import StaffScheduler from './pages/StaffScheduler';
import Products from './pages/customer/Products';
import ProductDetail from './pages/customer/ProductDetail';
import Cart from './pages/customer/Cart';
import Checkout from './pages/customer/Checkout';
import CustomerLogin from './pages/customer/Login';
import CustomerRegister from './pages/customer/Register';
import SellerLogin from './pages/seller/Login';
import SellerRegister from './pages/seller/Register';
import SellerLayout from './components/seller/SellerLayout';
import Dashboard from './pages/seller/Dashboard';
import ProductList from './pages/seller/ProductList';
import ProductUpload from './pages/seller/ProductUpload';
import SellerOrders from './pages/seller/Orders';
import AiAssistant from './pages/seller/AiAssistant';
import SellerNotifications from './pages/seller/Notifications';
import SellerProfile from './pages/seller/Profile';
import CustomerOrders from './pages/customer/Orders';
import OrderTracking from './pages/customer/OrderTracking';
import CustomerReviews from './pages/customer/Reviews';
import Replacement from './pages/customer/Replacement';
import CustomerLayout from './components/customer/CustomerLayout';
import BecomeSeller from './pages/BecomeSeller';
import AboutUs from './pages/AboutUs';
import SuccessStories from './pages/SuccessStories';
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsOfService from './pages/TermsOfService';
import ShippingInfo from './pages/ShippingInfo';
import Returns from './pages/Returns';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/scheduler" element={<StaffScheduler />} />
      <Route path="/ai-scheduler" element={<StaffScheduler />} />

      <Route path="/products" element={<Products />} />
      <Route path="/products/:id" element={<ProductDetail />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/checkout" element={<Checkout />} />
      <Route path="/customer/login" element={<CustomerLogin />} />
      <Route path="/customer/register" element={<CustomerRegister />} />

      {/* Customer Account Routes */}
      <Route path="/customer" element={<CustomerLayout />}>
        <Route path="orders" element={<CustomerOrders />} />
        <Route path="orders/:id" element={<OrderTracking />} />
        <Route path="reviews" element={<CustomerReviews />} />
        <Route path="replacements" element={<Replacement />} />
      </Route>

      <Route path="/seller/login" element={<SellerLogin />} />
      <Route path="/seller/register" element={<SellerRegister />} />

      <Route path="/become-seller" element={<BecomeSeller />} />
      <Route path="/about" element={<AboutUs />} />
      <Route path="/success-stories" element={<SuccessStories />} />
      <Route path="/privacy" element={<PrivacyPolicy />} />
      <Route path="/terms" element={<TermsOfService />} />
      <Route path="/shipping" element={<ShippingInfo />} />
      <Route path="/returns" element={<Returns />} />

      <Route path="/seller" element={<SellerLayout />}>
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="scheduler" element={<StaffScheduler />} />
        <Route path="products" element={<ProductList />} />
        <Route path="products/add" element={<ProductUpload />} />
        <Route path="orders" element={<SellerOrders />} />
        <Route path="assistant" element={<AiAssistant />} />
        <Route path="notifications" element={<SellerNotifications />} />
        <Route path="profile" element={<SellerProfile />} />
      </Route>
    </Routes>
  );
}

export default App;
