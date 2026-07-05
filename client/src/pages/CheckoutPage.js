import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import API from '../api/axios';
import styles from './CheckoutPage.module.css';
import { FiCheckCircle, FiCreditCard, FiTruck, FiMapPin, FiTrash2 } from 'react-icons/fi';
import { formatINR } from '../utils/formatPrice';

const CheckoutPage = () => {
  const { cartItems, clearCart, removeFromCart } = useCart();

  // Address State
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zip, setZip] = useState('');

  // Status State
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successOrder, setSuccessOrder] = useState(null);

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const res = await API.post('/orders/checkout', {
        shippingAddress: { street, city, state, zip },
        paymentMethod: 'mock_card'
      });

      setSuccessOrder(res.data.order);
      // Synchronously empty local cart
      clearCart();
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Transaction failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getSubtotal = () => {
    return cartItems.reduce((sum, item) => sum + parseFloat(item.price) * item.quantity, 0);
  };

  const shippingCost = getSubtotal() >= 1499 ? 0 : 99;
  const grandTotal = getSubtotal() + shippingCost;

  // Order Confirmed Success Screen
  if (successOrder) {
    return (
      <div className={`${styles.successScreen} container fade-in`}>
        <div className={`${styles.successCard} glass-panel`}>
          <FiCheckCircle className={styles.successIcon} />
          <h1>Order Placed Successfully!</h1>
          <p className={styles.subText}>Thank you for shopping with YourFits. Your mock payment has been processed.</p>

          <div className={styles.receipt}>
            <h3>Receipt & Summary</h3>
            <p>Order ID: <strong>#YF-00{successOrder.id}</strong></p>
            <p>Mock Payment ID: <strong>{successOrder.payment_id}</strong></p>
            <p>Total Paid: <strong>{formatINR(successOrder.total)}</strong></p>
            <div className={styles.addressBox}>
              <FiMapPin />
              <p>
                {successOrder.shipping_address?.street}, {successOrder.shipping_address?.city}, {successOrder.shipping_address?.state} {successOrder.shipping_address?.zip}
              </p>
            </div>
          </div>

          <div className={styles.successActions}>
            <Link to="/orders" className="btn btn-primary">Track Order History</Link>
            <Link to="/catalog" className="btn btn-secondary">Continue Shopping</Link>
          </div>
        </div>
      </div>
    );
  }

  // Redirect if cart empty on direct url navigations
  if (cartItems.length === 0) {
    return (
      <div className={`${styles.cartError} container fade-in`}>
        <h2>Your Shopping Bag is Empty</h2>
        <p>Return to catalog and add items before checking out.</p>
        <Link to="/catalog" className="btn btn-primary">Browse Shop</Link>
      </div>
    );
  }

  return (
    <div className={`${styles.checkoutPage} container fade-in`}>
      <h1>Secure Checkout</h1>

      <div className={styles.checkoutLayout}>
        {/* Left Side: Address Details Form */}
        <form onSubmit={handleCheckoutSubmit} className={`${styles.addressForm} glass-panel`}>
          <h2><FiTruck /> Shipping Information</h2>
          {errorMsg && <div className={styles.errorAlert}>{errorMsg}</div>}

          <div className="form-group">
            <label className="form-label" htmlFor="street">Street Address</label>
            <input
              id="street"
              type="text"
              className="form-input"
              value={street}
              onChange={(e) => setStreet(e.target.value)}
              placeholder="100 Style Blvd, Apt 2B"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="city">City</label>
            <input
              id="city"
              type="text"
              className="form-input"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Fashion City"
              required
            />
          </div>

          <div className={styles.formRow}>
            <div className="form-group" style={{ flexGrow: 1 }}>
              <label className="form-label" htmlFor="state">State / Province</label>
              <input
                id="state"
                type="text"
                className="form-input"
                value={state}
                onChange={(e) => setState(e.target.value)}
                placeholder="NY"
                required
              />
            </div>

            <div className="form-group" style={{ flexGrow: 1 }}>
              <label className="form-label" htmlFor="zip">Zip / Postal Code</label>
              <input
                id="zip"
                type="text"
                className="form-input"
                value={zip}
                onChange={(e) => setZip(e.target.value)}
                placeholder="10001"
                required
              />
            </div>
          </div>

          <h2><FiCreditCard /> Mock Payment Details</h2>
          <div className={styles.mockPaymentNotice}>
            <p>This is a simulated transaction. Card entry is auto-generated using secure sandbox keys.</p>
            <p><strong>Method:</strong> Mock Visa Ending 4242</p>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: '100%', marginTop: '20px' }}
          >
            {loading ? 'Processing Payment...' : `Authorise & Pay ${formatINR(grandTotal)}`}
          </button>
        </form>

        {/* Right Side: Order Summary items preview */}
        <aside className={`${styles.orderSummary} glass-panel`}>
          <h2>Bag Items</h2>

          <div className={styles.summaryList}>
            {cartItems.map(item => (
              <div key={item.id} className={styles.summaryItem}>
                <Link to={`/product/${item.product_id}`} className={styles.productLink}>
                  <img src={item.image_url} alt={item.name} />
                </Link>
                <div className={styles.itemMeta}>
                  <Link to={`/product/${item.product_id}`} className={styles.productLink}>
                    <h4>{item.name}</h4>
                  </Link>
                  <p>Qty: {item.quantity} | Size: {item.size} | Color: {item.color}</p>
                  <button
                    type="button"
                    className={styles.removeBtn}
                    onClick={() => removeFromCart(item.id)}
                    title="Remove item"
                  >
                    <FiTrash2 /> Remove
                  </button>
                </div>
                <span className={styles.itemPrice}>
                  {formatINR(parseFloat(item.price) * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className={styles.totalCalculations}>
            <div className={styles.calcRow}>
              <span>Subtotal</span>
              <span>{formatINR(getSubtotal())}</span>
            </div>
            <div className={styles.calcRow}>
              <span>Shipping</span>
              <span>{shippingCost === 0 ? 'FREE' : formatINR(shippingCost)}</span>
            </div>
            <div className={`${styles.calcRow} ${styles.grandTotal}`}>
              <span>Total Cost</span>
              <span>{formatINR(grandTotal)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default CheckoutPage;
