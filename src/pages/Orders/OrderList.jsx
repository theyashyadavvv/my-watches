import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ordersApi } from '../../lib/supabase';
import StatusBadge from '../../components/Orders/StatusBadge';
import Modal from '../../components/UI/Modal';

const ORDER_STATUSES = [
    'Order Placed',
    'Admin Review',
    'Confirmed',
    'Packed',
    'Dispatched',
    'Delivered'
];

export default function OrderList() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [statusModal, setStatusModal] = useState({ open: false, order: null });
    const [newStatus, setNewStatus] = useState('');
    const [updating, setUpdating] = useState(false);

    useEffect(() => {
        loadOrders();
    }, []);

    const loadOrders = async () => {
        try {
            setLoading(true);
            const data = await ordersApi.getAll();
            setOrders(data);
        } catch (error) {
            console.error('Error loading orders:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async () => {
        if (!statusModal.order || !newStatus) return;

        try {
            setUpdating(true);
            await ordersApi.updateStatus(statusModal.order.id, newStatus);
            setOrders(orders.map(o =>
                o.id === statusModal.order.id
                    ? { ...o, order_status: newStatus }
                    : o
            ));
            setStatusModal({ open: false, order: null });
        } catch (error) {
            console.error('Error updating status:', error);
        } finally {
            setUpdating(false);
        }
    };

    const handleCancelOrder = async (order) => {
        if (!confirm(`Cancel order for ${order.customer_name}?`)) return;

        try {
            await ordersApi.cancel(order.id);
            setOrders(orders.map(o =>
                o.id === order.id
                    ? { ...o, order_status: 'Cancelled' }
                    : o
            ));
        } catch (error) {
            console.error('Error cancelling order:', error);
        }
    };

    const openStatusModal = (order) => {
        setStatusModal({ open: true, order });
        setNewStatus(order.order_status);
    };

    const filteredOrders = orders.filter(o => {
        if (filter === 'all') return true;
        if (filter === 'pending') return ['Order Placed', 'Admin Review', 'Confirmed', 'Packed', 'Dispatched'].includes(o.order_status);
        if (filter === 'completed') return o.order_status === 'Delivered';
        if (filter === 'cancelled') return o.order_status === 'Cancelled';
        return true;
    });

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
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
            {/* Stats */}
            <div className="stats-grid" style={{ marginBottom: '24px' }}>
                <div className="stat-card">
                    <div className="stat-card-icon blue">📋</div>
                    <div className="stat-card-value">{orders.length}</div>
                    <div className="stat-card-label">Total Orders</div>
                </div>

                <div className="stat-card">
                    <div className="stat-card-icon yellow">⏳</div>
                    <div className="stat-card-value">
                        {orders.filter(o => ['Order Placed', 'Admin Review', 'Confirmed', 'Packed', 'Dispatched'].includes(o.order_status)).length}
                    </div>
                    <div className="stat-card-label">Pending</div>
                </div>

                <div className="stat-card">
                    <div className="stat-card-icon green">✅</div>
                    <div className="stat-card-value">
                        {orders.filter(o => o.order_status === 'Delivered').length}
                    </div>
                    <div className="stat-card-label">Delivered</div>
                </div>

                <div className="stat-card">
                    <div className="stat-card-icon red">❌</div>
                    <div className="stat-card-value">
                        {orders.filter(o => o.order_status === 'Cancelled').length}
                    </div>
                    <div className="stat-card-label">Cancelled</div>
                </div>
            </div>

            {/* Filter Tabs */}
            <div className="tabs">
                <button
                    className={`tab ${filter === 'all' ? 'active' : ''}`}
                    onClick={() => setFilter('all')}
                >
                    All Orders
                </button>
                <button
                    className={`tab ${filter === 'pending' ? 'active' : ''}`}
                    onClick={() => setFilter('pending')}
                >
                    Pending
                </button>
                <button
                    className={`tab ${filter === 'completed' ? 'active' : ''}`}
                    onClick={() => setFilter('completed')}
                >
                    Completed
                </button>
                <button
                    className={`tab ${filter === 'cancelled' ? 'active' : ''}`}
                    onClick={() => setFilter('cancelled')}
                >
                    Cancelled
                </button>
            </div>

            {/* Orders Table */}
            {filteredOrders.length === 0 ? (
                <div className="card">
                    <div className="empty-state">
                        <div className="empty-state-icon">📭</div>
                        <h3 className="empty-state-title">No orders found</h3>
                        <p className="empty-state-text">
                            {filter !== 'all'
                                ? 'No orders match this filter'
                                : 'Orders will appear here when customers place them'}
                        </p>
                    </div>
                </div>
            ) : (
                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Customer</th>
                                <th>Watch</th>
                                <th>Qty</th>
                                <th>Amount</th>
                                <th>Status</th>
                                <th>Date</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredOrders.map((order) => (
                                <tr key={order.id}>
                                    <td>
                                        <code style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                            {order.id.slice(0, 8)}...
                                        </code>
                                    </td>
                                    <td>
                                        <div>
                                            <div style={{ fontWeight: 500 }}>{order.customer_name}</div>
                                            <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                                                {order.phone_number}
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        {order.products ? (
                                            <div className="watch-info">
                                                {order.products.images?.[0] && (
                                                    <img
                                                        src={order.products.images[0]}
                                                        alt={order.products.model_name}
                                                        className="watch-image"
                                                        style={{ width: '40px', height: '40px' }}
                                                    />
                                                )}
                                                <div className="watch-details">
                                                    <span className="watch-brand">{order.products.brand}</span>
                                                    <span className="watch-model">{order.products.model_name}</span>
                                                </div>
                                            </div>
                                        ) : (
                                            <span style={{ color: 'var(--text-muted)' }}>N/A</span>
                                        )}
                                    </td>
                                    <td>{order.quantity}</td>
                                    <td>
                                        <span className="price">₹{order.total_amount}</span>
                                    </td>
                                    <td>
                                        <StatusBadge status={order.order_status} />
                                    </td>
                                    <td style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                                        {formatDate(order.created_at)}
                                    </td>
                                    <td>
                                        <div className="table-actions">
                                            <button
                                                className="btn btn-sm btn-secondary"
                                                onClick={() => openStatusModal(order)}
                                                disabled={order.order_status === 'Delivered' || order.order_status === 'Cancelled'}
                                            >
                                                📝 Status
                                            </button>
                                            {order.order_status !== 'Cancelled' && order.order_status !== 'Delivered' && (
                                                <button
                                                    className="btn btn-sm btn-danger"
                                                    onClick={() => handleCancelOrder(order)}
                                                >
                                                    ❌
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Status Update Modal */}
            <Modal
                isOpen={statusModal.open}
                onClose={() => setStatusModal({ open: false, order: null })}
                title="Update Order Status"
                footer={
                    <>
                        <button
                            className="btn btn-secondary"
                            onClick={() => setStatusModal({ open: false, order: null })}
                        >
                            Cancel
                        </button>
                        <button
                            className="btn btn-primary"
                            onClick={handleStatusUpdate}
                            disabled={updating || newStatus === statusModal.order?.order_status}
                        >
                            {updating ? 'Updating...' : 'Update Status'}
                        </button>
                    </>
                }
            >
                <div className="form-group">
                    <label className="form-label">Current Status</label>
                    <StatusBadge status={statusModal.order?.order_status} />
                </div>

                <div className="form-group">
                    <label className="form-label">New Status</label>
                    <select
                        className="form-input form-select"
                        value={newStatus}
                        onChange={(e) => setNewStatus(e.target.value)}
                    >
                        {ORDER_STATUSES.map(status => (
                            <option key={status} value={status}>{status}</option>
                        ))}
                    </select>
                </div>

                {/* Status Flow */}
                <div style={{ marginTop: '20px' }}>
                    <label className="form-label" style={{ marginBottom: '12px' }}>Order Flow</label>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                        {ORDER_STATUSES.map((status, index) => (
                            <div key={status} style={{ display: 'flex', alignItems: 'center' }}>
                                <span
                                    style={{
                                        padding: '4px 8px',
                                        borderRadius: '4px',
                                        fontSize: '0.75rem',
                                        background: newStatus === status ? 'var(--accent)' : 'var(--bg-secondary)',
                                        color: newStatus === status ? 'white' : 'var(--text-secondary)'
                                    }}
                                >
                                    {status}
                                </span>
                                {index < ORDER_STATUSES.length - 1 && (
                                    <span style={{ margin: '0 4px', color: 'var(--text-muted)' }}>→</span>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </Modal>
        </div>
    );
}
