import { useState, useEffect } from 'react';
import { customersApi } from '../../lib/supabase';
import Modal from '../../components/UI/Modal';
import StatusBadge from '../../components/Orders/StatusBadge';
import { formatPhoneNumber } from '../../lib/whatsapp';

export default function CustomerList() {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedCustomer, setSelectedCustomer] = useState(null);
    const [customerOrders, setCustomerOrders] = useState([]);
    const [loadingOrders, setLoadingOrders] = useState(false);

    useEffect(() => {
        loadCustomers();
    }, []);

    const loadCustomers = async () => {
        try {
            setLoading(true);
            const data = await customersApi.getAll();
            setCustomers(data);
        } catch (error) {
            console.error('Error loading customers:', error);
        } finally {
            setLoading(false);
        }
    };

    const viewCustomerOrders = async (customer) => {
        setSelectedCustomer(customer);
        setLoadingOrders(true);

        try {
            const orders = await customersApi.getOrdersByPhone(customer.phone_number);
            setCustomerOrders(orders);
        } catch (error) {
            console.error('Error loading customer orders:', error);
        } finally {
            setLoadingOrders(false);
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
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
            <div className="page-header">
                <h2 className="page-title">Customers ({customers.length})</h2>
            </div>

            {customers.length === 0 ? (
                <div className="card">
                    <div className="empty-state">
                        <div className="empty-state-icon">👥</div>
                        <h3 className="empty-state-title">No customers yet</h3>
                        <p className="empty-state-text">
                            Customer data will appear here when orders are placed
                        </p>
                    </div>
                </div>
            ) : (
                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Customer</th>
                                <th>Phone Number</th>
                                <th>City</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {customers.map((customer, index) => (
                                <tr key={index}>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div
                                                style={{
                                                    width: '40px',
                                                    height: '40px',
                                                    borderRadius: '50%',
                                                    background: 'linear-gradient(135deg, var(--accent), #8b5cf6)',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    fontWeight: '600',
                                                    fontSize: '14px'
                                                }}
                                            >
                                                {customer.customer_name?.charAt(0).toUpperCase() || '?'}
                                            </div>
                                            <span style={{ fontWeight: 500 }}>{customer.customer_name}</span>
                                        </div>
                                    </td>
                                    <td>
                                        <a
                                            href={`tel:${customer.phone_number}`}
                                            style={{ color: 'var(--accent)' }}
                                        >
                                            {formatPhoneNumber(customer.phone_number)}
                                        </a>
                                    </td>
                                    <td>{customer.delivery_city || '-'}</td>
                                    <td>
                                        <div className="table-actions">
                                            <button
                                                className="btn btn-sm btn-secondary"
                                                onClick={() => viewCustomerOrders(customer)}
                                            >
                                                📋 View Orders
                                            </button>
                                            <a
                                                href={`https://wa.me/${customer.phone_number.replace(/\D/g, '')}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="btn btn-sm btn-success"
                                            >
                                                💬 WhatsApp
                                            </a>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Customer Orders Modal */}
            <Modal
                isOpen={!!selectedCustomer}
                onClose={() => {
                    setSelectedCustomer(null);
                    setCustomerOrders([]);
                }}
                title={`Orders - ${selectedCustomer?.customer_name}`}
            >
                {loadingOrders ? (
                    <div className="loading-container" style={{ minHeight: '100px' }}>
                        <div className="loading-spinner"></div>
                    </div>
                ) : customerOrders.length === 0 ? (
                    <div className="empty-state" style={{ padding: '20px' }}>
                        <p className="empty-state-text">No orders found</p>
                    </div>
                ) : (
                    <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                        {customerOrders.map((order) => (
                            <div
                                key={order.id}
                                style={{
                                    padding: '16px',
                                    borderBottom: '1px solid var(--border)',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center'
                                }}
                            >
                                <div>
                                    <div style={{ fontWeight: 500, marginBottom: '4px' }}>
                                        {order.products?.brand} {order.products?.model_name}
                                    </div>
                                    <div style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                                        Qty: {order.quantity} • ₹{order.total_amount}
                                    </div>
                                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                                        {formatDate(order.created_at)}
                                    </div>
                                </div>
                                <StatusBadge status={order.order_status} />
                            </div>
                        ))}
                    </div>
                )}
            </Modal>
        </div>
    );
}
