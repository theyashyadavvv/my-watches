import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { productsApi } from '../lib/supabase';
import { generateWhatsAppLink } from '../lib/whatsapp';

export default function StoreFront() {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedBrand, setSelectedBrand] = useState('all');
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        loadProducts();
    }, []);

    const loadProducts = async () => {
        try {
            setLoading(true);
            const data = await productsApi.getAll();
            // Filter only available products
            setProducts(data.filter(p => p.is_available));
        } catch (error) {
            console.error('Error loading products:', error);
        } finally {
            setLoading(false);
        }
    };

    const brands = ['all', ...new Set(products.map(p => p.brand))];

    const filteredProducts = products.filter(p => {
        const matchesBrand = selectedBrand === 'all' || p.brand === selectedBrand;
        const matchesSearch =
            p.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.model_name.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesBrand && matchesSearch;
    });

    return (
        <div className="store">
            {/* Hero Section */}
            <section className="hero">
                <div className="hero-content">
                    <h1 className="hero-title">Premium Watch Collection</h1>
                    <p className="hero-subtitle">Discover luxury timepieces at unbeatable prices</p>
                    <a href="#products" className="btn-hero">Shop Now</a>
                </div>
                <div className="hero-overlay"></div>
            </section>

            {/* Products Section */}
            <section id="products" className="products-section">
                <div className="container">
                    <h2 className="section-title">Our Collection</h2>

                    {/* Filters */}
                    <div className="filters">
                        <div className="search-box">
                            <span className="search-icon">🔍</span>
                            <input
                                type="text"
                                placeholder="Search watches..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>

                        <div className="brand-filters">
                            {brands.map(brand => (
                                <button
                                    key={brand}
                                    className={`brand-btn ${selectedBrand === brand ? 'active' : ''}`}
                                    onClick={() => setSelectedBrand(brand)}
                                >
                                    {brand === 'all' ? 'All Brands' : brand}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Product Grid */}
                    {loading ? (
                        <div className="loading-state">
                            <div className="spinner"></div>
                            <p>Loading collection...</p>
                        </div>
                    ) : filteredProducts.length === 0 ? (
                        <div className="empty-state">
                            <span className="empty-icon">⌚</span>
                            <h3>No watches found</h3>
                            <p>Try a different search or filter</p>
                        </div>
                    ) : (
                        <div className="product-grid">
                            {filteredProducts.map(product => (
                                <ProductCard key={product.id} product={product} />
                            ))}
                        </div>
                    )}
                </div>
            </section>

            {/* Features Section */}
            <section className="features-section">
                <div className="container">
                    <div className="features-grid">
                        <div className="feature-card">
                            <span className="feature-icon">🚚</span>
                            <h3>Free Delivery</h3>
                            <p>Free shipping on orders above ₹5000</p>
                        </div>
                        <div className="feature-card">
                            <span className="feature-icon">🔒</span>
                            <h3>Secure Payment</h3>
                            <p>Pay via WhatsApp or COD</p>
                        </div>
                        <div className="feature-card">
                            <span className="feature-icon">✅</span>
                            <h3>Quality Guarantee</h3>
                            <p>Premium quality timepieces</p>
                        </div>
                        <div className="feature-card">
                            <span className="feature-icon">💬</span>
                            <h3>24/7 Support</h3>
                            <p>WhatsApp support anytime</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="footer">
                <div className="container">
                    <div className="footer-content">
                        <div className="footer-brand">
                            <h3>⌚ WatchStore</h3>
                            <p>Premium watches at affordable prices</p>
                        </div>
                        <div className="footer-links">
                            <h4>Quick Links</h4>
                            <a href="#products">Shop</a>
                            <a href="https://wa.me/919082488490" target="_blank">Contact</a>
                        </div>
                        <div className="footer-contact">
                            <h4>Get in Touch</h4>
                            <a href="https://wa.me/919082488490" target="_blank" className="whatsapp-link">
                                💬 WhatsApp Us
                            </a>
                        </div>
                    </div>
                    <div className="footer-bottom">
                        <p>&copy; 2026 WatchStore. All rights reserved.</p>
                    </div>
                </div>
            </footer>
        </div>
    );
}

function ProductCard({ product }) {
    const [currentImage, setCurrentImage] = useState(0);

    const images = product.images?.length > 0
        ? product.images
        : [null];

    const price = product.discount_price || product.price;
    const hasDiscount = product.discount_price && product.discount_price < product.price;
    const discountPercent = hasDiscount
        ? Math.round((1 - product.discount_price / product.price) * 100)
        : 0;

    const handleWhatsAppOrder = () => {
        window.open(generateWhatsAppLink(product, 1), '_blank');
    };

    return (
        <div className="product-card">
            {hasDiscount && (
                <div className="discount-badge">-{discountPercent}%</div>
            )}

            {product.stock === 0 && (
                <div className="out-of-stock-badge">Out of Stock</div>
            )}

            <div className="product-image">
                {images[currentImage] ? (
                    <img src={images[currentImage]} alt={product.model_name} />
                ) : (
                    <div className="placeholder-image">⌚</div>
                )}

                {images.length > 1 && (
                    <div className="image-dots">
                        {images.map((_, idx) => (
                            <button
                                key={idx}
                                className={`dot ${idx === currentImage ? 'active' : ''}`}
                                onClick={() => setCurrentImage(idx)}
                            />
                        ))}
                    </div>
                )}
            </div>

            <div className="product-info">
                <div className="product-brand">{product.brand}</div>
                <h3 className="product-name">{product.model_name}</h3>

                {product.copy_type && (
                    <span className="product-type">{product.copy_type}</span>
                )}

                <div className="product-specs">
                    {product.movement_type && <span>⚙️ {product.movement_type}</span>}
                    {product.case_size && <span>📐 {product.case_size}</span>}
                </div>

                <div className="product-price">
                    {hasDiscount && (
                        <span className="original-price">₹{product.price.toLocaleString()}</span>
                    )}
                    <span className="current-price">₹{price.toLocaleString()}</span>
                </div>

                <button
                    className="order-btn"
                    onClick={handleWhatsAppOrder}
                    disabled={product.stock === 0}
                >
                    {product.stock === 0 ? 'Out of Stock' : '💬 Order on WhatsApp'}
                </button>
            </div>
        </div>
    );
}
