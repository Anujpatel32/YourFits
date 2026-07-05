import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import styles from './ProductPage.module.css';
import { FiArrowLeft, FiShoppingBag, FiTruck, FiShield, FiRotateCcw } from 'react-icons/fi';
import { formatINR } from '../utils/formatPrice';

const ProductPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Selected Options
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        const res = await API.get(`/products/${id}`);
        const prod = res.data.product;
        setProduct(prod);

        // Pre-select first options if available
        if (prod.attributes && prod.attributes.sizes && prod.attributes.sizes.length > 0) {
          setSelectedSize(prod.attributes.sizes[0]);
        }
        if (prod.attributes && prod.attributes.colors && prod.attributes.colors.length > 0) {
          setSelectedColor(prod.attributes.colors[0]);
        }
      } catch (err) {
        setErrorMsg('Failed to load product. It may not exist or has been deactivated.');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleAddToCart = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    const hasSizes = product.attributes?.sizes && product.attributes.sizes.length > 0;
    const hasColors = product.attributes?.colors && product.attributes.colors.length > 0;

    if ((hasSizes && !selectedSize) || (hasColors && !selectedColor)) {
      setErrorMsg('Please select both size and color options.');
      return;
    }

    setAdding(true);
    setSuccessMsg('');
    setErrorMsg('');

    const res = await addToCart(product.id, qty, selectedSize, selectedColor);
    setAdding(false);

    if (res.success) {
      setSuccessMsg('Product added to your shopping bag!');
      setQty(1);
      setTimeout(() => setSuccessMsg(''), 4000);
    } else {
      setErrorMsg(res.message);
    }
  };

  if (loading) return <div className={`${styles.loader} container`}>Loading item details...</div>;

  if (errorMsg && !product) {
    return (
      <div className={`${styles.errorPage} container fade-in`}>
        <h2>Oops! Product Not Found</h2>
        <p>{errorMsg}</p>
        <Link to="/catalog" className="btn btn-primary">Return to Shop</Link>
      </div>
    );
  }

  // Calculate Price Modifier if size/color combinations alter cost
  let displayPrice = parseFloat(product.price);
  if (product.variants && product.variants.length > 0) {
    const matchingVariant = product.variants.find(
      v => v.size === selectedSize && v.color === selectedColor
    );
    if (matchingVariant) {
      displayPrice += parseFloat(matchingVariant.price_modifier);
    }
  }

  return (
    <div className={`${styles.productPage} container fade-in`}>
      <Link to="/catalog" className={styles.backBtn}>
        <FiArrowLeft /> Back to Catalog
      </Link>

      <div className={styles.productLayout}>
        {/* Left Column: Image */}
        <div className={styles.imageCol}>
          <div className={styles.imgWrapper}>
            <img src={product.image_url} alt={product.name} />
          </div>
        </div>

        {/* Right Column: Info & Buy */}
        <div className={styles.infoCol}>
          <span className={styles.categoryName}>{product.category_name}</span>
          <h1>{product.name}</h1>
          <p className={styles.price}>{formatINR(displayPrice)}</p>

          <p className={styles.description}>{product.description}</p>

          <div className={styles.purchaseControls}>
            {/* Feedback Alerts */}
            {successMsg && <div className={styles.successAlert}>{successMsg}</div>}
            {errorMsg && <div className={styles.errorAlert}>{errorMsg}</div>}

            {/* Colors Selection */}
            {product.attributes?.colors && (
              <div className={styles.optionGroup}>
                <span className={styles.optionLabel}>Select Color: {selectedColor}</span>
                <div className={styles.colorOptions}>
                  {product.attributes.colors.map(col => (
                    <button
                      key={col}
                      className={`${styles.colorBtn} ${selectedColor === col ? styles.activeOption : ''}`}
                      onClick={() => {
                        setSelectedColor(col);
                        setErrorMsg('');
                      }}
                    >
                      {col}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Sizes Selection */}
            {product.attributes?.sizes && (
              <div className={styles.optionGroup}>
                <span className={styles.optionLabel}>Select Size: {selectedSize}</span>
                <div className={styles.sizeOptions}>
                  {product.attributes.sizes.map(sz => (
                    <button
                      key={sz}
                      className={`${styles.sizeBtn} ${selectedSize === sz ? styles.activeOption : ''}`}
                      onClick={() => {
                        setSelectedSize(sz);
                        setErrorMsg('');
                      }}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity Selector & Checkout Button */}
            <div className={styles.actionRow}>
              <div className={styles.qtySelector}>
                <button
                  onClick={() => setQty(Math.max(1, qty - 1))}
                  aria-label="Decrease quantity"
                >
                  -
                </button>
                <span>{qty}</span>
                <button
                  onClick={() => setQty(qty + 1)}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              {user?.role === 'admin' ? (
                <button className="btn btn-secondary btn-disabled" disabled style={{ flexGrow: 1 }}>
                  Admin View Only
                </button>
              ) : (
                <button
                  onClick={handleAddToCart}
                  className="btn btn-primary"
                  style={{ flexGrow: 1 }}
                  disabled={adding}
                >
                  <FiShoppingBag /> {adding ? 'Adding to Bag...' : 'Add to Shopping Bag'}
                </button>
              )}
            </div>
          </div>

          {/* Premium Guarantees Grid */}
          <div className={styles.guaranteesGrid}>
            <div className={styles.guaranteeCard}>
              <FiTruck />
              <h4>Free Shipping</h4>
              <p>Free shipping above ₹1,499</p>
            </div>
            <div className={styles.guaranteeCard}>
              <FiShield />
              <h4>Secure Payments</h4>
              <p>Mock validated gateway</p>
            </div>
            <div className={styles.guaranteeCard}>
              <FiRotateCcw />
              <h4>30-Day Returns</h4>
              <p>Easy sizing swaps</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductPage;
