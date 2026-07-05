import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import io from 'socket.io-client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import API from '../api/axios';
import styles from './LivestreamPage.module.css';

// React Icons
import { FaPaperPlane, FaUserFriends, FaRegEye, FaTimes, FaShoppingBag, FaArrowLeft, FaVolumeMute, FaVolumeUp } from 'react-icons/fa';

export default function LivestreamPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCart } = useCart();

  // Livestream states
  const [streamInfo, setStreamInfo] = useState(null);
  const [products, setProducts] = useState([]);
  const [pinnedProduct, setPinnedProduct] = useState(null);
  const [messages, setMessages] = useState([]);
  const [viewerCount, setViewerCount] = useState(1);
  const [status, setStatus] = useState('scheduled');

  // Interactive states
  const [chatInput, setChatInput] = useState('');
  const [reactions, setReactions] = useState([]); // Array of { id, type, randX }
  const [isMuted, setIsMuted] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  
  // Selected variant for quick-add cart action
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [cartSuccessMsg, setCartSuccessMsg] = useState('');

  // Refs
  const socketRef = useRef(null);
  const chatBottomRef = useRef(null);
  const videoRef = useRef(null);

  // Fetch initial livestream data
  useEffect(() => {
    const fetchStreamData = async () => {
      try {
        const res = await API.get(`/livestreams/${id}`);
        const data = res.data;
        setStreamInfo(data.livestream);
        setProducts(data.products);
        setPinnedProduct(data.pinnedProduct);
        setStatus(data.livestream.status);

        // Map initial message structure
        const formattedMessages = (data.messages || []).map((msg) => ({
          id: msg.id,
          user_id: msg.user_id,
          user_name: msg.user_name,
          message: msg.message,
          created_at: msg.created_at
        }));
        setMessages(formattedMessages);
      } catch (err) {
        console.error('Error fetching stream data:', err.message);
        // Fallback for not found or error
        setCartSuccessMsg('Failed to load stream details.');
      }
    };

    fetchStreamData();
  }, [id]);

  // Connect to Socket.io server
  useEffect(() => {
    const socketUrl = process.env.REACT_APP_API_URL 
      ? process.env.REACT_APP_API_URL.replace('/api', '') 
      : 'http://localhost:5000';

    const socket = io(socketUrl, {
      withCredentials: true
    });
    socketRef.current = socket;

    // Join room
    socket.emit('join_stream', {
      streamId: id,
      userId: user ? user.id : Math.floor(Math.random() * 1000) + 10000,
      userName: user ? user.name : `Guest-${Math.floor(Math.random() * 900) + 100}`
    });

    // Listeners
    socket.on('viewer_count_update', ({ viewerCount: newCount }) => {
      setViewerCount(newCount);
    });

    socket.on('new_message', (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    socket.on('product_pinned', ({ product }) => {
      setPinnedProduct(product);
      if (product) {
        // Reset selections
        setSelectedSize('');
        setSelectedColor('');
      }
    });

    socket.on('new_reaction', ({ type }) => {
      const newReaction = {
        id: Math.random().toString(36).substring(2, 9),
        type,
        randX: Math.random()
      };
      setReactions((prev) => [...prev, newReaction]);

      // Remove reaction particle after animation duration (3s)
      setTimeout(() => {
        setReactions((prev) => prev.filter((r) => r.id !== newReaction.id));
      }, 3000);
    });

    socket.on('status_updated', ({ status: newStatus }) => {
      setStatus(newStatus);
    });

    return () => {
      socket.disconnect();
    };
  }, [id, user]);

  // Scroll chat to bottom on new messages
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Set default color and size when pinned product changes
  useEffect(() => {
    if (pinnedProduct) {
      try {
        const attributes = typeof pinnedProduct.attributes === 'string'
          ? JSON.parse(pinnedProduct.attributes)
          : pinnedProduct.attributes;
        
        if (attributes) {
          if (attributes.sizes && attributes.sizes.length > 0) {
            setSelectedSize(attributes.sizes[0]);
          }
          if (attributes.colors && attributes.colors.length > 0) {
            setSelectedColor(attributes.colors[0]);
          }
        }
      } catch (err) {
        console.error('Error parsing product attributes:', err);
      }
    }
  }, [pinnedProduct]);

  // Actions
  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!chatInput.trim() || !socketRef.current) return;

    if (!user) {
      navigate('/login', { state: { from: `/live/${id}` } });
      return;
    }

    socketRef.current.emit('send_message', {
      streamId: id,
      userId: user.id,
      userName: user.name,
      message: chatInput.trim()
    });

    setChatInput('');
  };

  const handleSendReaction = (type) => {
    if (!socketRef.current) return;
    socketRef.current.emit('send_reaction', {
      streamId: id,
      type
    });
  };

  const handleAddToCart = async () => {
    if (!user) {
      navigate('/login', { state: { from: `/live/${id}` } });
      return;
    }

    if (!pinnedProduct) return;

    const res = await addToCart(pinnedProduct.id, 1, selectedSize, selectedColor);
    if (res.success) {
      setCartSuccessMsg('Added to cart!');
      setTimeout(() => setCartSuccessMsg(''), 3000);
    } else {
      setCartSuccessMsg(res.message || 'Error adding to cart.');
      setTimeout(() => setCartSuccessMsg(''), 3000);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  if (!streamInfo) {
    return (
      <div className={styles.livePageContainer} style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <p>Loading livestream channel...</p>
      </div>
    );
  }

  // Parse product attributes
  const pinnedAttributes = pinnedProduct ? (
    typeof pinnedProduct.attributes === 'string'
      ? JSON.parse(pinnedProduct.attributes)
      : pinnedProduct.attributes
  ) : null;

  return (
    <div className={styles.livePageContainer}>
      
      {/* LEFT SECTION: Livestream Video Stream */}
      <div className={styles.videoSection}>
        
        {/* Badges Overlay */}
        <div className={styles.streamOverlayBadges}>
          <div style={{ display: 'flex', gap: '10px' }}>
            <Link to="/" className={styles.catalogToggleBtn} style={{ textDecoration: 'none', color: '#fff' }}>
              <FaArrowLeft /> Exit
            </Link>
            {status === 'live' && (
              <span className={styles.liveBadge}>● LIVE</span>
            )}
            {status === 'scheduled' && (
              <span className={styles.liveBadge} style={{ background: '#555', boxShadow: 'none' }}>UPCOMING</span>
            )}
            {status === 'ended' && (
              <span className={styles.liveBadge} style={{ background: '#333', boxShadow: 'none' }}>ENDED</span>
            )}
          </div>

          <div style={{ display: 'flex', gap: '10px' }}>
            <span className={styles.viewerCountBadge}>
              <FaRegEye /> {viewerCount} watching
            </span>
            <button className={styles.catalogToggleBtn} onClick={() => setIsDrawerOpen(true)}>
              <FaShoppingBag /> Products ({products.length})
            </button>
          </div>
        </div>

        {/* Video Player Display Container */}
        <div className={styles.playerContainer}>
          {status === 'ended' ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <h2>This Livestream Has Ended</h2>
              <p style={{ color: '#aaa', marginTop: '10px' }}>Thank you for joining! Replay and shoppable clips will be uploaded shortly.</p>
              <Link to="/catalog" className={styles.quickBuyButton} style={{ display: 'inline-block', textDecoration: 'none', width: 'auto', marginTop: '20px', padding: '10px 20px' }}>
                Go to Catalog
              </Link>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                className={styles.videoPlayer}
                src={streamInfo.video_url}
                autoPlay
                loop
                muted
                playsInline
              />

              {/* Host Badge overlay */}
              <div className={styles.hostBadge}>
                Hosted by {streamInfo.host_name}
              </div>

              {/* Floating reactions particles area */}
              <div className={styles.reactionStream}>
                {reactions.map((reaction) => (
                  <span
                    key={reaction.id}
                    className={styles.floatingEmoji}
                    style={{
                      '--rand-x': reaction.randX,
                      left: `${10 + reaction.randX * 70}%`
                    }}
                  >
                    {reaction.type === 'heart' && '❤️'}
                    {reaction.type === 'fire' && '🔥'}
                    {reaction.type === 'clap' && '👏'}
                    {reaction.type === 'like' && '👍'}
                  </span>
                ))}
              </div>

              {/* Mute button overlay */}
              <div className={styles.videoControls}>
                <button className={styles.controlBtn} onClick={toggleMute}>
                  {isMuted ? <FaVolumeMute /> : <FaVolumeUp />}
                </button>
              </div>

              {/* Emoji floating reaction bottom clicker bar */}
              <div className={styles.emojiReactionsBar}>
                <button className={styles.emojiButton} onClick={() => handleSendReaction('heart')}>❤️</button>
                <button className={styles.emojiButton} onClick={() => handleSendReaction('fire')}>🔥</button>
                <button className={styles.emojiButton} onClick={() => handleSendReaction('clap')}>👏</button>
                <button className={styles.emojiButton} onClick={() => handleSendReaction('like')}>👍</button>
              </div>

              {/* Live-Pinned Shoppable Product Card Overlay */}
              {pinnedProduct && (
                <div className={styles.pinnedProductCard}>
                  <img src={pinnedProduct.image_url} alt={pinnedProduct.name} />
                  <div className={styles.pinnedProductInfo}>
                    <div>
                      <span className={styles.pinnedBadge}>Featured Product</span>
                      <h4>{pinnedProduct.name}</h4>
                      <p className={styles.pinnedPrice}>₹{pinnedProduct.price}</p>
                    </div>

                    {/* Sizing & Color Selectors */}
                    <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                      {pinnedAttributes && pinnedAttributes.sizes && (
                        <select
                          value={selectedSize}
                          onChange={(e) => setSelectedSize(e.target.value)}
                          style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '4px', fontSize: '0.75rem', padding: '2px' }}
                        >
                          {pinnedAttributes.sizes.map((s) => (
                            <option key={s} value={s} style={{ color: '#000' }}>{s}</option>
                          ))}
                        </select>
                      )}
                      {pinnedAttributes && pinnedAttributes.colors && (
                        <select
                          value={selectedColor}
                          onChange={(e) => setSelectedColor(e.target.value)}
                          style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', border: '1px solid rgba(255,255,255,0.2)', borderRadius: '4px', fontSize: '0.75rem', padding: '2px' }}
                        >
                          {pinnedAttributes.colors.map((c) => (
                            <option key={c} value={c} style={{ color: '#000' }}>{c}</option>
                          ))}
                        </select>
                      )}
                    </div>

                    <button className={styles.quickBuyButton} onClick={handleAddToCart}>
                      Add to Cart
                    </button>
                    {cartSuccessMsg && (
                      <span style={{ fontSize: '0.7rem', color: '#ffd700', textAlign: 'center', display: 'block', marginTop: '4px' }}>
                        {cartSuccessMsg}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Info panel about stream */}
        <div style={{ padding: '20px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '700', margin: '0 0 5px' }}>{streamInfo.title}</h2>
          <p style={{ fontSize: '0.85rem', color: '#aaa', lineHeight: '1.4' }}>{streamInfo.description}</p>
        </div>

        {/* Slidable Catalog Drawer of all stream products */}
        <div className={`${styles.catalogDrawer} ${isDrawerOpen ? styles.catalogDrawerOpen : ''}`}>
          <div className={styles.drawerHeader}>
            <h3>Stream Products</h3>
            <button className={styles.closeDrawerBtn} onClick={() => setIsDrawerOpen(false)}>
              <FaTimes />
            </button>
          </div>
          <div className={styles.drawerProductsList}>
            {products.map((prod) => (
              <div key={prod.id} className={styles.drawerProductItem}>
                <img src={prod.image_url} alt={prod.name} />
                <div className={styles.drawerProductDetails}>
                  <div>
                    <h4>{prod.name}</h4>
                    <p className={styles.drawerProductPrice}>₹{prod.price}</p>
                  </div>
                  <Link to={`/product/${prod.id}`} className={styles.viewProductBtn} target="_blank">
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* RIGHT SECTION: Real-time Live Chat Panel */}
      <div className={styles.chatPanel}>
        <div className={styles.chatHeader}>
          <h3><FaUserFriends /> Live Chat Feed</h3>
        </div>

        <div className={styles.messagesList}>
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`${styles.chatMessage} ${msg.isSystem ? styles.systemMessage : ''}`}
              style={msg.user_id === 0 ? {} : { borderLeftColor: `hsl(${(msg.user_id * 75) % 360}, 70%, 60%)` }}
            >
              <span className={styles.senderName} style={msg.user_id === 0 ? { color: '#ffb199' } : { color: `hsl(${(msg.user_id * 75) % 360}, 80%, 75%)` }}>
                {msg.user_name}
              </span>
              <span className={styles.messageText}>{msg.message}</span>
            </div>
          ))}
          <div ref={chatBottomRef} />
        </div>

        <form className={styles.chatInputArea} onSubmit={handleSendMessage}>
          <input
            type="text"
            className={styles.chatInput}
            placeholder={user ? "Type a message..." : "Log in to join the chat"}
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            disabled={!user}
          />
          <button type="submit" className={styles.sendButton} disabled={!user}>
            <FaPaperPlane />
          </button>
        </form>
      </div>

    </div>
  );
}
