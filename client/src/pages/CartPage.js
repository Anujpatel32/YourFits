import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import styles from './CartPage.module.css';
import { FiTrash2, FiArrowLeft, FiShoppingBag, FiCreditCard } from 'react-icons/fi';
import { formatINR } from '../utils/formatPrice';

const CartPage = () => {
  const { cartItems, updateQuantity, removeFromCart, clearCart, getCartTotal } = useCart();
  const navigate = useNavigate();

  const handleQtyChange = (cartItemId, currentQty, amount) => {
    const newQty = currentQty + amount;
    if (newQty >= 1) {
      updateQuantity(cartItemId, newQty);
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className={`${styles.emptyCart} container fade-in`}>
        <FiShoppingBag className={styles.emptyIcon} />
        <h2>Your Shopping Bag is Empty</h2>
        <p>Explore our premium collections and add your fits.</p>
        <Link to="/catalog" className="btn btn-primary">Start Shopping</Link>
      </div>
    );
  }

  const FREE_SHIPPING_THRESHOLD = 1499;
  const shippingCost = getCartTotal() >= FREE_SHIPPING_THRESHOLD ? 0 : 99;
  const grandTotal = getCartTotal() + shippingCost;

  return (
    <div className={`${styles.cartPage} container fade-in`}>
      <h1>Shopping Bag</h1>

      <div className={styles.cartLayout}>
        {/* Left Side: Items list */}
        <div className={styles.itemsColumn}>
          <div className={styles.tableHeader}>
            <span>Product Details</span>
            <span>Quantity</span>
            <span>Subtotal</span>
          </div>

          <div className={styles.itemsList}>
            {cartItems.map(item => (
              <div key={item.id} className={`${styles.cartItem} glass-panel`}>
                <div className={styles.itemMeta}>
                  <Link to={`/product/${item.product_id}`} className={styles.productLink}>
                    <div className={styles.imgWrapper}>
                      <img src={item.image_url} alt={item.name} />
                    </div>
                  </Link>
                  <div className={styles.metaDetails}>
                    <Link to={`/product/${item.product_id}`} className={styles.productLink}>
                      <h3>{item.name}</h3>
                    </Link>
                    <p className={styles.variantSpec}>
                      Size: <span>{item.size}</span> | Color: <span>{item.color}</span>
                    </p>
                    <p className={styles.unitPrice}>{formatINR(item.price)} each</p>
                  </div>
                </div>

                <div className={styles.qtyControl}>
                  <div className={styles.qtyWrapper}>
                    <button
                      onClick={() => handleQtyChange(item.id, item.quantity, -1)}
                      aria-label="Decrease quantity"
                    >
                      -
                    </button>
                    <span>{item.quantity}</span>
                    <button
                      onClick={() => handleQtyChange(item.id, item.quantity, 1)}
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                  <button
                    className={styles.deleteBtn}
                    onClick={() => removeFromCart(item.id)}
                    aria-label="Remove item from bag"
                  >
                    <FiTrash2 /> Remove
                  </button>
                </div>

                <div className={styles.subtotal}>
                  {formatINR(parseFloat(item.price) * item.quantity)}
                </div>
              </div>
            ))}
          </div>

          <div className={styles.footerActions}>
            <Link to="/catalog" className={styles.continueLink}>
              <FiArrowLeft /> Continue Shopping
            </Link>
            <button className={`${styles.clearBtn} btn btn-secondary btn-sm`} onClick={clearCart}>
              <FiTrash2 /> Clear Shopping Bag
            </button>
          </div>
        </div>

        {/* Right Side: Order Summary Panel */}
        <aside className={`${styles.summaryPanel} glass-panel`}>
          <h2>Order Summary</h2>

          <div className={styles.summaryRow}>
            <span>Bag Subtotal</span>
            <span>{formatINR(getCartTotal())}</span>
          </div>

          <div className={styles.summaryRow}>
            <span>Shipping</span>
            <span>{shippingCost === 0 ? 'FREE' : formatINR(shippingCost)}</span>
          </div>
          {shippingCost > 0 && (
            <p className={styles.shippingTip}>Add <strong>{formatINR(FREE_SHIPPING_THRESHOLD - getCartTotal())}</strong> more to get FREE shipping!</p>
          )}

          <div className={`${styles.summaryRow} ${styles.grandTotalRow}`}>
            <span>Total Cost</span>
            <span>{formatINR(grandTotal)}</span>
          </div>

          <button
            onClick={() => navigate('/checkout')}
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '30px' }}
          >
            <FiCreditCard /> Proceed to Checkout
          </button>
        </aside>
      </div>
    </div>
  );
};

export default CartPage;
