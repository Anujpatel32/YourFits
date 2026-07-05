import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import io from 'socket.io-client';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import styles from './BroadcasterPanel.module.css';

// React Icons
import { FaPlay, FaStop, FaTimes, FaBroadcastTower, FaUsers, FaHeart, FaCommentDots, FaShoppingBag, FaChartLine } from 'react-icons/fa';

export default function BroadcasterPanel() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  // Route guarding (ensure auth and admin role)
  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/login');
    }
  }, [user, navigate]);

  // States
  const [streamInfo, setStreamInfo] = useState(null);
  const [products, setProducts] = useState([]);
  const [pinnedProduct, setPinnedProduct] = useState(null);
  
  // Real-time analytics states
  const [status, setStatus] = useState('scheduled');
  const [viewerCount, setViewerCount] = useState(0);
  const [totalLikes, setTotalLikes] = useState(25); // base mock like values
  const [messagesReceived, setMessagesReceived] = useState(0);
  const [simulatedSales, setSimulatedSales] = useState(0);

  // Success / error alerts
  const [alertMsg, setAlertMsg] = useState('');

  // Refs
  const socketRef = useRef(null);

  // Load stream details
  useEffect(() => {
    const fetchStreamData = async () => {
      try {
        const res = await API.get(`/livestreams/${id}`);
        const data = res.data;
        setStreamInfo(data.livestream);
        setProducts(data.products);
        setPinnedProduct(data.pinnedProduct);
        setStatus(data.livestream.status);
        setMessagesReceived(data.messages?.length || 0);

        // seed some mock sales based on messages
        setSimulatedSales((data.messages?.length || 0) * 499 + 1499);
      } catch (err) {
        console.error('Error loading broadcaster stream data:', err.message);
        setAlertMsg('Failed to load livestream data.');
      }
    };

    fetchStreamData();
  }, [id]);

  // Setup WebSocket connection for live commands
  useEffect(() => {
    if (!user || user.role !== 'admin') return;

    const socketUrl = process.env.REACT_APP_API_URL 
      ? process.env.REACT_APP_API_URL.replace('/api', '') 
      : 'http://localhost:5000';

    const socket = io(socketUrl, {
      withCredentials: true
    });
    socketRef.current = socket;

    socket.emit('join_stream', {
      streamId: id,
      userId: user.id,
      userName: `Host (${user.name})`
    });

    // Listeners
    socket.on('viewer_count_update', ({ viewerCount: newCount }) => {
      setViewerCount(newCount);
    });

    socket.on('new_message', () => {
      setMessagesReceived((prev) => prev + 1);
      // Increment simulated sales on some chat activity
      if (Math.random() > 0.6) {
        setSimulatedSales((prev) => prev + 999);
      }
    });

    socket.on('new_reaction', () => {
      setTotalLikes((prev) => prev + 1);
    });

    return () => {
      socket.disconnect();
    };
  }, [id, user]);

  // Change stream status
  const handleUpdateStatus = async (newStatus) => {
    try {
      await API.put(`/livestreams/${id}/status`, { status: newStatus });
      setStatus(newStatus);
      setAlertMsg(`Stream status changed to ${newStatus.toUpperCase()}!`);
      setTimeout(() => setAlertMsg(''), 3000);

      // Emit socket event to update all viewer states in real time
      if (socketRef.current) {
        socketRef.current.emit('stream_status_change', {
          streamId: id,
          status: newStatus
        });
      }
    } catch (err) {
      console.error('Error changing stream status:', err.message);
      setAlertMsg('Error updating status.');
      setTimeout(() => setAlertMsg(''), 3000);
    }
  };

  // Pin product
  const handlePinProduct = async (product) => {
    try {
      await API.put(`/livestreams/${id}/pin`, { productId: product.id });
      setPinnedProduct(product);
      setAlertMsg(`Pinned product: ${product.name}`);
      setTimeout(() => setAlertMsg(''), 3000);

      // Emit socket event so viewers get the pinned card immediately
      if (socketRef.current) {
        socketRef.current.emit('pin_product', {
          streamId: id,
          product
        });
      }
    } catch (err) {
      console.error('Error pinning product:', err.message);
      setAlertMsg('Error pinning product.');
      setTimeout(() => setAlertMsg(''), 3000);
    }
  };

  // Unpin product
  const handleUnpinProduct = async () => {
    try {
      await API.delete(`/livestreams/${id}/pin`);
      setPinnedProduct(null);
      setAlertMsg('Unpinned featured product.');
      setTimeout(() => setAlertMsg(''), 3000);

      // Emit socket event to clear viewers' cards
      if (socketRef.current) {
        socketRef.current.emit('pin_product', {
          streamId: id,
          product: null
        });
      }
    } catch (err) {
      console.error('Error unpinning product:', err.message);
      setAlertMsg('Error unpinning product.');
      setTimeout(() => setAlertMsg(''), 3000);
    }
  };

  if (!streamInfo) {
    return (
      <div className={styles.broadcasterContainer} style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <p>Loading Broadcaster Console...</p>
      </div>
    );
  }

  return (
    <div className={styles.broadcasterContainer}>
      
      {/* HEADER SECTION */}
      <div className={styles.dashboardHeader}>
        <div className={styles.titleArea}>
          <h1><FaBroadcastTower /> Broadcaster Console</h1>
          <p>Channel: {streamInfo.title} | Hosted by {streamInfo.host_name}</p>
        </div>

        <div className={styles.controlsArea}>
          {status !== 'live' ? (
            <button className={`${styles.actionBtn} ${styles.startBtn}`} onClick={() => handleUpdateStatus('live')}>
              <FaPlay /> Start Stream
            </button>
          ) : (
            <button className={`${styles.actionBtn} ${styles.endBtn}`} onClick={() => handleUpdateStatus('ended')}>
              <FaStop /> Stop Stream
            </button>
          )}
          <Link to="/admin" className={`${styles.actionBtn} ${styles.exitBtn}`} style={{ textDecoration: 'none' }}>
            <FaTimes /> Close Dashboard
          </Link>
        </div>
      </div>

      {/* Alert banner */}
      {alertMsg && (
        <div style={{ background: 'rgba(255, 215, 0, 0.15)', color: '#ffd700', padding: '12px 20px', borderRadius: '8px', border: '1px solid gold', fontSize: '0.9rem' }}>
          {alertMsg}
        </div>
      )}

      {/* DASHBOARD GRID */}
      <div className={styles.dashboardGrid}>
        
        {/* LEFT COLUMN: Feed Preview & Analytics */}
        <div className={styles.leftPanel}>
          
          {/* Broadcaster Feed Preview Card */}
          <div className={styles.widgetCard}>
            <h3>Broadcaster Monitor Feed</h3>
            <div className={styles.previewVideoWrapper}>
              <video
                className={styles.previewVideo}
                src={streamInfo.video_url}
                autoPlay
                loop
                muted
                playsInline
              />
              <span className={styles.previewBadge}>
                {status.toUpperCase()} PREVIEW
              </span>
            </div>
            <p style={{ fontSize: '0.75rem', color: '#aaa', marginTop: '10px', textAlign: 'center' }}>
              * Preview matches live ingest resolution (H.264/AAC loop).
            </p>
          </div>

          {/* Real-Time Stream Analytics */}
          <div className={styles.widgetCard}>
            <h3><FaChartLine /> Real-Time Analytics</h3>
            <div className={styles.analyticsList}>
              <div className={styles.analyticItem}>
                <span className={styles.analyticLabel}><FaUsers /> Active Viewers</span>
                <span className={styles.analyticValue}>{viewerCount}</span>
              </div>
              <div className={styles.analyticItem} style={{ borderLeftColor: '#ff0844' }}>
                <span className={styles.analyticLabel}><FaHeart /> Total Likes</span>
                <span className={styles.analyticValue}>{totalLikes}</span>
              </div>
              <div className={styles.analyticItem} style={{ borderLeftColor: '#ffd700' }}>
                <span className={styles.analyticLabel}><FaCommentDots /> Messages Sent</span>
                <span className={styles.analyticValue}>{messagesReceived}</span>
              </div>
              <div className={styles.analyticItem} style={{ borderLeftColor: '#00b09b' }}>
                <span className={styles.analyticLabel}><FaShoppingBag /> Live Sales (Est.)</span>
                <span className={styles.analyticValue}>₹{simulatedSales}</span>
              </div>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: Pinned Products & Stream Catalog Controls */}
        <div className={styles.rightPanel}>
          
          {/* Active Featured Product Control */}
          <div className={styles.widgetCard}>
            <h3>Active Featured Product</h3>
            {pinnedProduct ? (
              <div style={{ display: 'flex', gap: '20px', background: 'rgba(255,255,255,0.02)', padding: '15px', borderRadius: '12px', border: '1px solid gold' }}>
                <img src={pinnedProduct.image_url} alt={pinnedProduct.name} style={{ width: '80px', height: '110px', objectFit: 'cover', borderRadius: '8px' }} />
                <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <div>
                    <h4 style={{ margin: '0 0 5px', fontSize: '1.05rem', fontWeight: '700' }}>{pinnedProduct.name}</h4>
                    <p style={{ color: 'gold', fontWeight: '700', fontSize: '1.1rem', margin: '0' }}>₹{pinnedProduct.price}</p>
                    <p style={{ fontSize: '0.8rem', color: '#aaa', margin: '5px 0 0' }}>Description: {pinnedProduct.description?.substring(0, 100)}...</p>
                  </div>
                  <button className={styles.unpinBtn} style={{ marginTop: '10px' }} onClick={handleUnpinProduct}>
                    Unpin Product (Remove from Feed)
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '30px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px dashed rgba(255,255,255,0.1)' }}>
                <p style={{ color: '#aaa', margin: 0 }}>No product is currently featured on the stream overlay.</p>
                <p style={{ color: '#666', fontSize: '0.8rem', margin: '5px 0 0' }}>Select a product from the list below to pin it to all viewers' screens.</p>
              </div>
            )}
          </div>

          {/* Stream Catalog List Controls */}
          <div className={styles.widgetCard}>
            <h3>Stream Product Catalog</h3>
            <div className={styles.productsControlGrid}>
              {products.map((prod) => {
                const isCurrentPinned = pinnedProduct && pinnedProduct.id === prod.id;
                return (
                  <div key={prod.id} className={`${styles.productRow} ${isCurrentPinned ? styles.productRowActive : ''}`}>
                    <div className={styles.productInfoArea}>
                      <img src={prod.image_url} alt={prod.name} />
                      <div className={styles.productText}>
                        <h4>{prod.name}</h4>
                        <p>₹{prod.price}</p>
                      </div>
                    </div>

                    <div>
                      {isCurrentPinned ? (
                        <span className={styles.pinnedLabel}>Active Featured</span>
                      ) : (
                        <button className={styles.pinBtn} onClick={() => handlePinProduct(prod)}>
                          Pin to Stream
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
