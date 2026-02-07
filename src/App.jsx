import { BrowserRouter, Routes, Route } from 'react-router-dom';

// Admin pages
import DashboardLayout from './components/Layout/DashboardLayout';
import Overview from './pages/Overview';
import WatchList from './pages/Watches/WatchList';
import AddWatch from './pages/Watches/AddWatch';
import EditWatch from './pages/Watches/EditWatch';
import StockDashboard from './pages/Stock/StockDashboard';
import OrderList from './pages/Orders/OrderList';
import CustomerList from './pages/Customers/CustomerList';

// Customer pages
import StoreFront from './pages/StoreFront';
import ProductDetail from './pages/ProductDetail';

// Styles
import './styles/index.css';
import './styles/store.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Customer-facing store (default) */}
        <Route path="/" element={<StoreFront />} />
        <Route path="/product/:id" element={<ProductDetail />} />

        {/* Admin dashboard */}
        <Route path="/admin" element={<DashboardLayout />}>
          <Route index element={<Overview />} />
          <Route path="watches" element={<WatchList />} />
          <Route path="watches/add" element={<AddWatch />} />
          <Route path="watches/edit/:id" element={<EditWatch />} />
          <Route path="stock" element={<StockDashboard />} />
          <Route path="orders" element={<OrderList />} />
          <Route path="customers" element={<CustomerList />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
