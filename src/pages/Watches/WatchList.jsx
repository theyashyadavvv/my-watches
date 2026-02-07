import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { productsApi } from '../../lib/supabase';
import Modal from '../../components/UI/Modal';

export default function WatchList() {
    const navigate = useNavigate();
    const [watches, setWatches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [deleteModal, setDeleteModal] = useState({ open: false, watch: null });
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        loadWatches();
    }, []);

    const loadWatches = async () => {
        try {
            setLoading(true);
            const data = await productsApi.getAll();
            setWatches(data);
        } catch (error) {
            console.error('Error loading watches:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!deleteModal.watch) return;

        try {
            setDeleting(true);
            await productsApi.delete(deleteModal.watch.id);
            setWatches(watches.filter(w => w.id !== deleteModal.watch.id));
            setDeleteModal({ open: false, watch: null });
        } catch (error) {
            console.error('Error deleting watch:', error);
        } finally {
            setDeleting(false);
        }
    };

    const filteredWatches = watches.filter(watch =>
        watch.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
        watch.model_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (watch.copy_type && watch.copy_type.toLowerCase().includes(searchQuery.toLowerCase()))
    );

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
                <h2 className="page-title">All Watches ({watches.length})</h2>
                <Link to="/admin/watches/add" className="btn btn-primary">
                    ➕ Add Watch
                </Link>
            </div>

            <div className="search-filters">
                <input
                    type="text"
                    className="form-input search-input"
                    placeholder="Search by brand, model, or type..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>

            {filteredWatches.length === 0 ? (
                <div className="card">
                    <div className="empty-state">
                        <div className="empty-state-icon">⌚</div>
                        <h3 className="empty-state-title">No watches found</h3>
                        <p className="empty-state-text">
                            {searchQuery ? 'Try a different search term' : 'Add your first watch to get started'}
                        </p>
                        {!searchQuery && (
                            <Link to="/admin/watches/add" className="btn btn-primary">
                                Add Your First Watch
                            </Link>
                        )}
                    </div>
                </div>
            ) : (
                <div className="table-container">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Watch</th>
                                <th>Copy Type</th>
                                <th>Price</th>
                                <th>Stock</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredWatches.map((watch) => (
                                <tr key={watch.id}>
                                    <td>
                                        <div className="watch-info">
                                            {watch.images?.[watch.primary_image_index || 0] ? (
                                                <img
                                                    src={watch.images[watch.primary_image_index || 0]}
                                                    alt={watch.model_name}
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
                                                <span className="watch-brand">{watch.brand}</span>
                                                <span className="watch-model">{watch.model_name}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td>{watch.copy_type || '-'}</td>
                                    <td>
                                        {watch.discount_price ? (
                                            <div>
                                                <span className="price-original">₹{watch.price}</span>
                                                <span className="price price-discount">₹{watch.discount_price}</span>
                                            </div>
                                        ) : (
                                            <span className="price">₹{watch.price}</span>
                                        )}
                                    </td>
                                    <td>
                                        <span className={
                                            watch.stock === 0 ? 'stock-low' :
                                                watch.stock <= 5 ? 'stock-warning' : 'stock-ok'
                                        }>
                                            {watch.stock}
                                        </span>
                                    </td>
                                    <td>
                                        <span className={`badge ${watch.is_available ? 'badge-success' : 'badge-neutral'}`}>
                                            {watch.is_available ? 'Active' : 'Hidden'}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="table-actions">
                                            <button
                                                className="btn btn-sm btn-secondary"
                                                onClick={() => navigate(`/admin/watches/edit/${watch.id}`)}
                                            >
                                                ✏️ Edit
                                            </button>
                                            <button
                                                className="btn btn-sm btn-danger"
                                                onClick={() => setDeleteModal({ open: true, watch })}
                                            >
                                                🗑️
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            <Modal
                isOpen={deleteModal.open}
                onClose={() => setDeleteModal({ open: false, watch: null })}
                title="Delete Watch"
                footer={
                    <>
                        <button
                            className="btn btn-secondary"
                            onClick={() => setDeleteModal({ open: false, watch: null })}
                        >
                            Cancel
                        </button>
                        <button
                            className="btn btn-danger"
                            onClick={handleDelete}
                            disabled={deleting}
                        >
                            {deleting ? 'Deleting...' : 'Delete'}
                        </button>
                    </>
                }
            >
                <p>Are you sure you want to delete <strong>{deleteModal.watch?.brand} {deleteModal.watch?.model_name}</strong>?</p>
                <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>
                    This action cannot be undone.
                </p>
            </Modal>
        </div>
    );
}
