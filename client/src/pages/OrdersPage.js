import React, { useState, useEffect } from 'react';
import API from '../api/axios';
import styles from './OrdersPage.module.css';
import { FiShoppingBag, FiTruck, FiCalendar, FiX, FiMapPin } from 'react-icons/fi';
import { formatINR } from '../utils/formatPrice';

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [, setModalLoading] = useState(false); // loading state reserved for future spinner

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await API.get('/orders');
        setOrders(res.data.orders || []);
      } catch (err) {
        console.error('Error fetching orders:', err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const handleViewDetails = async (orderId) => {
    setModalLoading(true);
    try {
      const res = await API.get(`/orders/${orderId}`);
      setSelectedOrder(res.data.order);
    } catch (err) {
      console.error('Error fetching order details:', err.message);
    } finally {
      setModalLoading(false);
    }
  };

  const handleCloseModal = () => setSelectedOrder(null);

  const handleCancelOrder = async (orderId) => {
    if (!window.confirm('Are you sure you want to cancel this order?')) return;
    try {
      const res = await API.post(`/orders/${orderId}/cancel`);
      if (res.data.success) {
        setOrders(prevOrders => 
          prevOrders.map(o => o.id === orderId ? { ...o, status: 'cancelled' } : o)
        );
        if (selectedOrder && selectedOrder.id === orderId) {
          setSelectedOrder(prev => ({ ...prev, status: 'cancelled' }));
        }
        alert('Order cancelled successfully.');
      }
    } catch (err) {
      console.error('Error cancelling order:', err.message);
      alert(err.response?.data?.message || 'Failed to cancel order.');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'paid': return styles.statusPaid;
      case 'shipped': return styles.statusShipped;
      case 'delivered': return styles.statusDelivered;
      case 'cancelled': return styles.statusCancelled;
      default: return styles.statusPending;
    }
  };

  if (loading) return <div className={`${styles.loader} container`}>Retrieving order ledger...</div>;

  return (
    <div className={`${styles.ordersPage} container fade-in`}>
      <h1>My Order History</h1>

      {orders.length === 0 ? (
        <div className={styles.noOrders}>
          <FiShoppingBag className={styles.noIcon} />
          <h2>No Orders Placed Yet</h2>
          <p>Once you make a purchase via checkout, your orders will appear here.</p>
        </div>
      ) : (
        <div className={styles.ordersList}>
          {orders.map(order => (
            <div key={order.id} className={`${styles.orderCard} glass-panel`}>
              <div className={styles.cardHeader}>
                <div>
                  <span className={styles.orderId}>Order #YF-00{order.id}</span>
                  <div className={styles.metaRow}>
                    <span><FiCalendar /> {new Date(order.created_at).toLocaleDateString()}</span>
                    <span>{formatINR(order.total)}</span>
                  </div>
                </div>
                <span className={`${styles.statusBadge} ${getStatusColor(order.status)}`}>
                  {order.status.toUpperCase()}
                </span>
              </div>

              <div className={styles.cardActions}>
                <p><FiTruck /> Track your mock shipment package updates</p>
                <div className={styles.actionButtons}>
                  {['pending', 'paid'].includes(order.status) && (
                    <button 
                      className={`btn btn-secondary btn-sm ${styles.cancelBtn}`}
                      onClick={() => handleCancelOrder(order.id)}
                    >
                      Cancel Order
                    </button>
                  )}
                  <button className="btn btn-secondary btn-sm" onClick={() => handleViewDetails(order.id)}>
                    View Receipt Details
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Details Receipt Modal Overlay */}
      {selectedOrder && (
        <div className={styles.modalOverlay} onClick={handleCloseModal}>
          <div className={`${styles.modalCard} glass-panel`} onClick={(e) => e.stopPropagation()}>
            <button className={styles.closeBtn} onClick={handleCloseModal} aria-label="Close modal">
              <FiX />
            </button>

            <h2>Order Details (#YF-00{selectedOrder.id})</h2>
            <div className={styles.modalMeta}>
              <p>Placed On: <strong>{new Date(selectedOrder.created_at).toLocaleString()}</strong></p>
              <p>Status: <span className={`${styles.statusBadge} ${getStatusColor(selectedOrder.status)}`}>{selectedOrder.status.toUpperCase()}</span></p>
              <p>Transaction Reference: <strong>{selectedOrder.payment_id}</strong></p>
            </div>

            {/* Address */}
            <div className={styles.addressSection}>
              <h3><FiMapPin /> Delivery Location</h3>
              <p>
                {selectedOrder.shipping_address?.street}, {selectedOrder.shipping_address?.city}, {selectedOrder.shipping_address?.state} {selectedOrder.shipping_address?.zip}
              </p>
            </div>

            {/* Items Ordered List */}
            <div className={styles.itemsSection}>
              <h3>Items Ordered</h3>
              <div className={styles.itemsContainer}>
                {selectedOrder.items?.map(item => (
                  <div key={item.id} className={styles.itemLine}>
                    <img src={item.image_url} alt={item.name} />
                    <div className={styles.itemMetaRow}>
                      <h4>{item.name}</h4>
                      <p>Qty: {item.quantity} | Size: {item.size} | Color: {item.color}</p>
                    </div>
                    <span className={styles.itemCost}>
                      {formatINR(parseFloat(item.price) * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className={styles.modalTotal}>
              <span>Grand Total Cost</span>
              <span>{formatINR(selectedOrder.total)}</span>
            </div>

            {['pending', 'paid'].includes(selectedOrder.status) && (
              <button 
                className={`btn btn-secondary btn-sm ${styles.modalCancelBtn}`}
                onClick={() => handleCancelOrder(selectedOrder.id)}
              >
                Cancel Order
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default OrdersPage;
