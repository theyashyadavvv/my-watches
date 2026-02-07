import { useState, useEffect } from 'react';
import { productsApi } from '../../lib/supabase';

export default function StockDashboard() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, low, out
    const [editingId, setEditingId] = useState(null);
    const [editValue, setEditValue] = useState('');
    const [saving, setSaving] = useState(false);

    const LOW_STOCK_THRESHOLD = 5;

    useEffect(() => {
        loadProducts();
    }, []);

    const loadProducts = async () => {
        try {
            setLoading(true);
            const data = await productsApi.getAll();
            setProducts(data);
        } catch (error) {
            console.error('Error loading products:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleEditStock = (product) => {
        setEditingId(product.id);
        setEditValue(product.stock.toString());
    };

    const handleSaveStock = async (productId) => {
        try {
            setSaving(true);
            const newStock = parseInt(editValue) || 0;
            await productsApi.updateStock(productId, newStock);

            // Update local state
            setProducts(products.map(p =>
                p.id === productId ? { ...p, stock: newStock } : p
            ));
            setEditingId(null);
        } catch (error) {
            console.error('Error updating stock:', error);
        } finally {
            setSaving(false);
        }
    };

    const handleKeyDown = (e, productId) => {
        if (e.key === 'Enter') {
            handleSaveStock(productId);
        } else if (e.key === 'Escape') {
            setEditingId(null);
        }
    };

    const filteredProducts = products.filter(p => {
        if (filter === 'low') return p.stock > 0 && p.stock <= LOW_STOCK_THRESHOLD;
        if (filter === 'out') return p.stock === 0;
        return true;
    });

    const stats = {
        total: products.length,
        inStock: products.filter(p => p.stock > LOW_STOCK_THRESHOLD).length,
        lowStock: products.filter(p => p.stock > 0 && p.stock <= LOW_STOCK_THRESHOLD).length,
        outOfStock: products.filter(p => p.stock === 0).length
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
                    <div className="stat-card-icon blue">📦</div>
                    <div className="stat-card-value">{stats.total}</div>
                    <div className="stat-card-label">Total Products</div>
                </div>

                <div className="stat-card">
                    <div className="stat-card-icon green">✅</div>
                    <div className="stat-card-value">{stats.inStock}</div>
                    <div className="stat-card-label">In Stock</div>
                </div>

                <div className="stat-card">
                    <div className="stat-card-icon yellow">⚠️</div>
                    <div className="stat-card-value">{stats.lowStock}</div>
                    <div className="stat-card-label">Low Stock (&le;{LOW_STOCK_THRESHOLD})</div>
                </div>

                <div className="stat-card">
                    <div className="stat-card-icon red">🚫</div>
                    <div className="stat-card-value">{stats.outOfStock}</div>
                    <div className="stat-card-label">Out of Stock</div>
                </div>
            </div>

            {/* Alerts */}
            {stats.outOfStock > 0 && (
                <div className="alert alert-danger" style={{ marginBottom: '16px' }}>
                    <span className="alert-icon">🚨</span>
                    <div>
                        <strong>{stats.outOfStock} product{stats.outOfStock > 1 ? 's are' : ' is'} out of stock!</strong>
                        <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                            Customers cannot purchase these items until stock is updated.
                        </p>
                    </div>
                </div>
            )}

            {stats.lowStock > 0 && (
                <div className="alert alert-warning" style={{ marginBottom: '20px' }}>
                    <span className="alert-icon">⚠️</span>
                    <div>
                        <strong>{stats.lowStock} product{stats.lowStock > 1 ? 's have' : ' has'} low stock</strong>
                        <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                            Consider restocking these items soon.
                        </p>
                    </div>
                </div>
            )}

            {/* Filter Tabs */}
            <div className="tabs">
                <button
                    className={`tab ${filter === 'all' ? 'active' : ''}`}
                    onClick={() => setFilter('all')}
                >
                    All ({products.length})
                </button>
                <button
                    className={`tab ${filter === 'low' ? 'active' : ''}`}
                    onClick={() => setFilter('low')}
                >
                    Low Stock ({stats.lowStock})
                </button>
                <button
                    className={`tab ${filter === 'out' ? 'active' : ''}`}
                    onClick={() => setFilter('out')}
                >
                    Out of Stock ({stats.outOfStock})
                </button>
            </div>

            {/* Products Table */}
            {filteredProducts.length === 0 ? (
                <div className="card">
                    <div className="empty-state">
                        <div className="empty-state-icon">📦</div>
                        <h3 className="empty-state-title">No products found</h3>
                        <p className="empty-state-text">
                            {filter !== 'all'
                                ? 'No products match this filter'
                                : 'Add some products to manage their stock'}
                        </p>
                    </div>
                </div>
            ) : (
                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Copy Type</th>
                                <th>Current Stock</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredProducts.map((product) => (
                                <tr key={product.id}>
                                    <td>
                                        <div className="watch-info">
                                            {product.images?.[0] ? (
                                                <img
                                                    src={product.images[0]}
                                                    alt={product.model_name}
                                                    className="watch-image"
                                                />
                                            ) : (
                                                <div className="watch-image" style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    fontSize: '24px'
                                                }}>
                                                    ⌚
                                                </div>
                                            )}
                                            <div className="watch-details">
                                                <span className="watch-brand">{product.brand}</span>
                                                <span className="watch-model">{product.model_name}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td>{product.copy_type || '-'}</td>
                                    <td>
                                        {editingId === product.id ? (
                                            <input
                                                type="number"
                                                className="form-input stock-input"
                                                value={editValue}
                                                onChange={(e) => setEditValue(e.target.value)}
                                                onKeyDown={(e) => handleKeyDown(e, product.id)}
                                                autoFocus
                                                min="0"
                                            />
                                        ) : (
                                            <span className={
                                                product.stock === 0 ? 'stock-low' :
                                                    product.stock <= LOW_STOCK_THRESHOLD ? 'stock-warning' : 'stock-ok'
                                            }>
                                                {product.stock}
                                            </span>
                                        )}
                                    </td>
                                    <td>
                                        {product.stock === 0 ? (
                                            <span className="badge badge-danger">Out of Stock</span>
                                        ) : product.stock <= LOW_STOCK_THRESHOLD ? (
                                            <span className="badge badge-warning">Low Stock</span>
                                        ) : (
                                            <span className="badge badge-success">In Stock</span>
                                        )}
                                    </td>
                                    <td>
                                        {editingId === product.id ? (
                                            <div className="table-actions">
                                                <button
                                                    className="btn btn-sm btn-success"
                                                    onClick={() => handleSaveStock(product.id)}
                                                    disabled={saving}
                                                >
                                                    ✓
                                                </button>
                                                <button
                                                    className="btn btn-sm btn-secondary"
                                                    onClick={() => setEditingId(null)}
                                                >
                                                    ✕
                                                </button>
                                            </div>
                                        ) : (
                                            <button
                                                className="btn btn-sm btn-secondary"
                                                onClick={() => handleEditStock(product)}
                                            >
                                                ✏️ Update
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
