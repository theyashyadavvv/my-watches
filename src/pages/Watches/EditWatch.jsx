import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { productsApi, uploadImage } from '../../lib/supabase';
import ImageUploader from '../../components/Watches/ImageUploader';

export default function EditWatch() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [formData, setFormData] = useState(null);
    const [images, setImages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        loadWatch();
    }, [id]);

    const loadWatch = async () => {
        try {
            setLoading(true);
            const watch = await productsApi.getById(id);

            setFormData({
                brand: watch.brand || '',
                model_name: watch.model_name || '',
                copy_type: watch.copy_type || '',
                price: watch.price?.toString() || '',
                discount_price: watch.discount_price?.toString() || '',
                stock: watch.stock?.toString() || '0',
                movement_type: watch.movement_type || '',
                case_size: watch.case_size || '',
                strap_type: watch.strap_type || '',
                warranty: watch.warranty || '',
                description: watch.description || '',
                is_available: watch.is_available ?? true
            });

            // Convert existing images to format expected by ImageUploader
            if (watch.images && watch.images.length > 0) {
                const existingImages = watch.images.map((url, index) => ({
                    url,
                    preview: url,
                    isPrimary: index === (watch.primary_image_index || 0)
                }));
                setImages(existingImages);
            }
        } catch (err) {
            console.error('Error loading watch:', err);
            setError('Failed to load watch');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // Validation
        if (!formData.brand.trim()) {
            setError('Brand is required');
            return;
        }
        if (!formData.model_name.trim()) {
            setError('Model name is required');
            return;
        }
        if (!formData.price || parseFloat(formData.price) <= 0) {
            setError('Valid price is required');
            return;
        }

        try {
            setSaving(true);

            // Handle images - upload new ones, keep existing URLs
            const uploadedUrls = [];
            let primaryIndex = 0;

            for (let i = 0; i < images.length; i++) {
                const img = images[i];
                if (img.file) {
                    // New image - upload it
                    const url = await uploadImage(img.file);
                    uploadedUrls.push(url);
                } else if (img.url) {
                    // Existing image - keep URL
                    uploadedUrls.push(img.url);
                }
                if (img.isPrimary) {
                    primaryIndex = uploadedUrls.length - 1;
                }
            }

            // Update product
            const productData = {
                brand: formData.brand.trim(),
                model_name: formData.model_name.trim(),
                copy_type: formData.copy_type.trim() || null,
                price: parseFloat(formData.price),
                discount_price: formData.discount_price ? parseFloat(formData.discount_price) : null,
                stock: parseInt(formData.stock) || 0,
                movement_type: formData.movement_type.trim() || null,
                case_size: formData.case_size.trim() || null,
                strap_type: formData.strap_type.trim() || null,
                warranty: formData.warranty.trim() || null,
                description: formData.description.trim() || null,
                images: uploadedUrls,
                primary_image_index: primaryIndex,
                is_available: formData.is_available
            };

            await productsApi.update(id, productData);
            navigate('/watches');
        } catch (err) {
            console.error('Error updating watch:', err);
            setError('Failed to update watch. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="loading-spinner"></div>
            </div>
        );
    }

    if (!formData) {
        return (
            <div className="card">
                <div className="empty-state">
                    <div className="empty-state-icon">❌</div>
                    <h3 className="empty-state-title">Watch not found</h3>
                    <button className="btn btn-primary" onClick={() => navigate('/watches')}>
                        Back to Watches
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div>
            <form onSubmit={handleSubmit}>
                {error && (
                    <div className="alert alert-danger" style={{ marginBottom: '20px' }}>
                        <span className="alert-icon">⚠️</span>
                        <span>{error}</span>
                    </div>
                )}

                <div className="card" style={{ marginBottom: '24px' }}>
                    <h3 className="card-title" style={{ marginBottom: '20px' }}>Basic Information</h3>

                    <div className="form-row">
                        <div className="form-group">
                            <label className="form-label">Brand *</label>
                            <input
                                type="text"
                                name="brand"
                                className="form-input"
                                placeholder="e.g., Rolex, Omega"
                                value={formData.brand}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Model Name *</label>
                            <input
                                type="text"
                                name="model_name"
                                className="form-input"
                                placeholder="e.g., Submariner, Speedmaster"
                                value={formData.model_name}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label className="form-label">Copy Type</label>
                            <select
                                name="copy_type"
                                className="form-input form-select"
                                value={formData.copy_type}
                                onChange={handleChange}
                            >
                                <option value="">Select type</option>
                                <option value="First Copy">First Copy</option>
                                <option value="Super Clone">Super Clone</option>
                                <option value="AAA">AAA</option>
                                <option value="Master">Master</option>
                                <option value="Original">Original</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Stock Quantity</label>
                            <input
                                type="number"
                                name="stock"
                                className="form-input"
                                placeholder="0"
                                min="0"
                                value={formData.stock}
                                onChange={handleChange}
                            />
                        </div>
                    </div>
                </div>

                <div className="card" style={{ marginBottom: '24px' }}>
                    <h3 className="card-title" style={{ marginBottom: '20px' }}>Pricing</h3>

                    <div className="form-row">
                        <div className="form-group">
                            <label className="form-label">Price (₹) *</label>
                            <input
                                type="number"
                                name="price"
                                className="form-input"
                                placeholder="0"
                                min="0"
                                step="0.01"
                                value={formData.price}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label">Discount Price (₹)</label>
                            <input
                                type="number"
                                name="discount_price"
                                className="form-input"
                                placeholder="Leave empty if no discount"
                                min="0"
                                step="0.01"
                                value={formData.discount_price}
                                onChange={handleChange}
                            />
                        </div>
                    </div>
                </div>

                <div className="card" style={{ marginBottom: '24px' }}>
                    <h3 className="card-title" style={{ marginBottom: '20px' }}>Specifications</h3>

                    <div className="form-row">
                        <div className="form-group">
                            <label className="form-label">Movement Type</label>
                            <select
                                name="movement_type"
                                className="form-input form-select"
                                value={formData.movement_type}
                                onChange={handleChange}
                            >
                                <option value="">Select movement</option>
                                <option value="Automatic">Automatic</option>
                                <option value="Quartz">Quartz</option>
                                <option value="Manual">Manual</option>
                                <option value="Mechanical">Mechanical</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Case Size</label>
                            <input
                                type="text"
                                name="case_size"
                                className="form-input"
                                placeholder="e.g., 40mm, 42mm"
                                value={formData.case_size}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label className="form-label">Strap Type</label>
                            <select
                                name="strap_type"
                                className="form-input form-select"
                                value={formData.strap_type}
                                onChange={handleChange}
                            >
                                <option value="">Select strap</option>
                                <option value="Steel">Steel</option>
                                <option value="Leather">Leather</option>
                                <option value="Rubber">Rubber</option>
                                <option value="Nato">Nato</option>
                                <option value="Bracelet">Bracelet</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label className="form-label">Warranty</label>
                            <input
                                type="text"
                                name="warranty"
                                className="form-input"
                                placeholder="e.g., 6 months, 1 year"
                                value={formData.warranty}
                                onChange={handleChange}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Description</label>
                        <textarea
                            name="description"
                            className="form-input form-textarea"
                            placeholder="Enter watch description..."
                            value={formData.description}
                            onChange={handleChange}
                        />
                    </div>
                </div>

                <div className="card" style={{ marginBottom: '24px' }}>
                    <h3 className="card-title" style={{ marginBottom: '20px' }}>Product Images</h3>
                    <ImageUploader
                        images={images}
                        onChange={setImages}
                        maxImages={10}
                    />
                </div>

                <div className="card" style={{ marginBottom: '24px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <input
                            type="checkbox"
                            name="is_available"
                            id="is_available"
                            checked={formData.is_available}
                            onChange={handleChange}
                            style={{ width: '20px', height: '20px' }}
                        />
                        <label htmlFor="is_available" style={{ cursor: 'pointer' }}>
                            <strong>Available for purchase</strong>
                            <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.875rem' }}>
                                Uncheck to hide this watch from customers
                            </p>
                        </label>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => navigate('/watches')}
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="btn btn-primary btn-lg"
                        disabled={saving}
                    >
                        {saving ? 'Saving...' : '💾 Update Watch'}
                    </button>
                </div>
            </form>
        </div>
    );
}
