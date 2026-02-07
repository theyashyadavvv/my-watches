import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productsApi, ordersApi } from '../lib/supabase';
import StatusBadge from '../components/Orders/StatusBadge';

export default function Overview() {
    const [stats, setStats] = useState({
        totalProducts: 0,
        lowStock: 0,
        pendingOrders: 0,
        totalCustomers: 0
    });
    const [recentOrders, setRecentOrders] = useState([]);
    const [lowStockProducts, setLowStockProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadDashboardData();
    }, []);

    const loadDashboardData = async () => {
        try {
            setLoading(true);

            // Load all data in parallel
            const [products, orders, lowStock] = await Promise.all([
                productsApi.getAll(),
                ordersApi.getRecent(5),
                productsApi.getLowStock(5)
            ]);

            // Calculate unique customers from orders
            const allOrders = await ordersApi.getAll();
            const uniquePhones = new Set(allOrders.map(o => o.phone_number));

            // Count pending orders
            const pendingStatuses = ['Order Placed', 'Admin Review', 'Confirmed', 'Packed', 'Dispatched'];
            const pendingCount = allOrders.filter(o => pendingStatuses.includes(o.order_status)).length;

            setStats({
                totalProducts: products.length,
                lowStock: lowStock.length,
                pendingOrders: pendingCount,
                totalCustomers: uniquePhones.size
            });

            setRecentOrders(orders);
            setLowStockProducts(lowStock.slice(0, 5));
        } catch (error) {
            console.error('Error loading dashboard:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="loading-spinner"></div>
            </div>
        );
    }

    return (
        <div>
            {/* Stats Grid */}
            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-card-icon blue">⌚</div>
                    <div className="stat-card-value">{stats.totalProducts}</div>
                    <div className="stat-card-label">Total Watches</div>
                </div>

                <div className="stat-card">
                    <div className="stat-card-icon yellow">⚠️</div>
                    <div className="stat-card-value">{stats.lowStock}</div>
                    <div className="stat-card-label">Low Stock Items</div>
                </div>

                <div className="stat-card">
                    <div className="stat-card-icon green">🛒</div>
                    <div className="stat-card-value">{stats.pendingOrders}</div>
                    <div className="stat-card-label">Pending Orders</div>
                </div>

                <div className="stat-card">
                    <div className="stat-card-icon blue">👥</div>
                    <div className="stat-card-value">{stats.totalCustomers}</div>
                    <div className="stat-card-label">Total Customers</div>
                </div>
            </div>

            {/* Two Column Section */}
            <div className="section-grid">
                {/* Recent Orders */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">Recent Orders</h3>
                        <Link to="/admin/orders" className="btn btn-sm btn-secondary">View All</Link>
                    </div>

                    {recentOrders.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-state-icon">📭</div>
                            <p className="empty-state-text">No orders yet</p>
                        </div>
                    ) : (
                        <div className="table-container" style={{ border: 'none' }}>
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Customer</th>
                                        <th>Watch</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recentOrders.map((order) => (
                                        <tr key={order.id}>
                                            <td>{order.customer_name}</td>
                                            <td>
                                                {order.products?.brand} {order.products?.model_name}
                                            </td>
                                            <td>
                                                <StatusBadge status={order.order_status} />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* Low Stock Alert */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">Low Stock Alert</h3>
                        <Link to="/admin/stock" className="btn btn-sm btn-secondary">Manage Stock</Link>
                    </div>

                    {lowStockProducts.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-state-icon">✅</div>
                            <p className="empty-state-text">All items are well stocked</p>
                        </div>
                    ) : (
                        <div>
                            {lowStockProducts.map((product) => (
                                <div
                                    key={product.id}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        padding: '12px 0',
                                        borderBottom: '1px solid var(--border)'
                                    }}
                                >
                                    <div className="watch-info">
                                        {product.images?.[0] ? (
                                            <img
                                                src={product.images[0]}
                                                alt={product.model_name}
                                                className="watch-image"
                                            />
                                        ) : (
                                            <div className="watch-image" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                ⌚
                                            </div>
                                        )}
                                        <div className="watch-details">
                                            <span className="watch-brand">{product.brand}</span>
                                            <span className="watch-model">{product.model_name}</span>
                                        </div>
                                    </div>
                                    <span className={product.stock === 0 ? 'stock-low' : 'stock-warning'}>
                                        {product.stock === 0 ? 'Out of Stock' : `${product.stock} left`}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
