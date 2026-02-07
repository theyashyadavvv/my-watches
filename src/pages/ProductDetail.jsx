import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { productsApi } from '../lib/supabase';
import { generateWhatsAppLink } from '../lib/whatsapp';

export default function ProductDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentImage, setCurrentImage] = useState(0);
    const [quantity, setQuantity] = useState(1);

    useEffect(() => {
        loadProduct();
    }, [id]);

    const loadProduct = async () => {
        try {
            setLoading(true);
            const data = await productsApi.getById(id);
            setProduct(data);
        } catch (error) {
            console.error('Error loading product:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="store">
                <div className="loading-state" style={{ minHeight: '80vh' }}>
                    <div className="spinner"></div>
                    <p>Loading...</p>
                </div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="store">
                <div className="container" style={{ padding: '100px 20px', textAlign: 'center' }}>
                    <h2>Product not found</h2>
                    <button className="btn-hero" onClick={() => navigate('/')}>
                        Back to Shop
                    </button>
                </div>
            </div>
        );
    }

    const images = product.images?.length > 0 ? product.images : [null];
    const price = product.discount_price || product.price;
    const hasDiscount = product.discount_price && product.discount_price < product.price;
    const discountPercent = hasDiscount
        ? Math.round((1 - product.discount_price / product.price) * 100)
        : 0;
    const totalPrice = price * quantity;

    const handleWhatsAppOrder = () => {
        window.open(generateWhatsAppLink(product, quantity), '_blank');
    };

    return (
        <div className="store">
            {/* Header */}
            <header className="store-header">
                <div className="container">
                    <button className="back-btn" onClick={() => navigate('/')}>
                        ← Back to Shop
                    </button>
                    <a href="/" className="store-logo">⌚ WatchStore</a>
                </div>
            </header>

            {/* Product Detail */}
            <div className="product-detail">
                <div className="container">
                    <div className="product-detail-grid">
                        {/* Image Gallery */}
                        <div className="product-gallery">
                            <div className="main-image">
                                {images[currentImage] ? (
                                    <img src={images[currentImage]} alt={product.model_name} />
                                ) : (
                                    <div className="placeholder-image large">⌚</div>
                                )}

                                {hasDiscount && (
                                    <div className="discount-badge large">-{discountPercent}% OFF</div>
                                )}
                            </div>

                            {images.length > 1 && (
                                <div className="thumbnail-grid">
                                    {images.map((img, idx) => (
                                        <button
                                            key={idx}
                                            className={`thumbnail ${idx === currentImage ? 'active' : ''}`}
                                            onClick={() => setCurrentImage(idx)}
                                        >
                                            {img ? (
                                                <img src={img} alt={`View ${idx + 1}`} />
                                            ) : (
                                                <span>⌚</span>
                                            )}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Product Info */}
                        <div className="product-detail-info">
                            <div className="product-brand-tag">{product.brand}</div>
                            <h1 className="product-title">{product.model_name}</h1>

                            {product.copy_type && (
                                <span className="product-type-badge">{product.copy_type}</span>
                            )}

                            <div className="product-price-section">
                                {hasDiscount && (
                                    <span className="original-price large">₹{product.price.toLocaleString()}</span>
                                )}
                                <span className="current-price large">₹{price.toLocaleString()}</span>
                                {hasDiscount && (
                                    <span className="save-badge">Save ₹{(product.price - product.discount_price).toLocaleString()}</span>
                                )}
                            </div>

                            {/* Stock Status */}
                            <div className="stock-status">
                                {product.stock === 0 ? (
                                    <span className="out-of-stock">❌ Out of Stock</span>
                                ) : product.stock <= 5 ? (
                                    <span className="low-stock">⚠️ Only {product.stock} left!</span>
                                ) : (
                                    <span className="in-stock">✅ In Stock</span>
                                )}
                            </div>

                            {/* Specifications */}
                            <div className="specs-section">
                                <h3>Specifications</h3>
                                <div className="specs-grid">
                                    {product.movement_type && (
                                        <div className="spec-item">
                                            <span className="spec-label">Movement</span>
                                            <span className="spec-value">{product.movement_type}</span>
                                        </div>
                                    )}
                                    {product.case_size && (
                                        <div className="spec-item">
                                            <span className="spec-label">Case Size</span>
                                            <span className="spec-value">{product.case_size}</span>
                                        </div>
                                    )}
                                    {product.strap_type && (
                                        <div className="spec-item">
                                            <span className="spec-label">Strap</span>
                                            <span className="spec-value">{product.strap_type}</span>
                                        </div>
                                    )}
                                    {product.warranty && (
                                        <div className="spec-item">
                                            <span className="spec-label">Warranty</span>
                                            <span className="spec-value">{product.warranty}</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Description */}
                            {product.description && (
                                <div className="description-section">
                                    <h3>Description</h3>
                                    <p>{product.description}</p>
                                </div>
                            )}

                            {/* Order Section */}
                            <div className="order-section">
                                <div className="quantity-selector">
                                    <label>Quantity:</label>
                                    <div className="quantity-controls">
                                        <button
                                            onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                            disabled={quantity <= 1}
                                        >
                                            −
                                        </button>
                                        <span>{quantity}</span>
                                        <button
                                            onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                                            disabled={quantity >= product.stock}
                                        >
                                            +
                                        </button>
                                    </div>
                                </div>

                                <div className="total-price">
                                    <span>Total:</span>
                                    <span className="total-amount">₹{totalPrice.toLocaleString()}</span>
                                </div>

                                <button
                                    className="order-btn large"
                                    onClick={handleWhatsAppOrder}
                                    disabled={product.stock === 0}
                                >
                                    {product.stock === 0 ? 'Out of Stock' : '💬 Order on WhatsApp'}
                                </button>

                                <p className="order-note">
                                    Click to open WhatsApp with your order details
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Footer */}
            <footer className="footer">
                <div className="container">
                    <div className="footer-bottom">
                        <p>&copy; 2026 WatchStore. All rights reserved.</p>
                    </div>
                </div>
            </footer>
        </div>
    );
}
