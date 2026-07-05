import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import styles from './HomePage.module.css';
import { formatINR } from '../utils/formatPrice';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

const HomePage = () => {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [liveStreams, setLiveStreams] = useState([]);
  const [loadingStreams, setLoadingStreams] = useState(true);
  const scrollContainerRef = useRef(null);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        // Fetching 8 recommended products for a rich horizontal scroll track
        const res = await API.get('/products?limit=8');
        setFeatured(res.data.products || []);
      } catch (error) {
        console.error('Error fetching featured products:', error.message);
      } finally {
        setLoading(false);
      }
    };

    const fetchLiveStreams = async () => {
      try {
        const res = await API.get('/livestreams');
        setLiveStreams(res.data.livestreams || []);
      } catch (error) {
        console.error('Error fetching live streams:', error.message);
      } finally {
        setLoadingStreams(false);
      }
    };

    fetchFeatured();
    fetchLiveStreams();
  }, []);


  const scroll = (direction) => {
    if (scrollContainerRef.current) {
      const { scrollLeft } = scrollContainerRef.current;
      // Scroll by 330px (item width 300px + gap 30px)
      const scrollAmount = 330;
      const targetScroll = direction === 'left' 
        ? scrollLeft - scrollAmount 
        : scrollLeft + scrollAmount;

      scrollContainerRef.current.scrollTo({
        left: targetScroll,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className={`${styles.homePage} fade-in`}>
      {/* Hero Section */}
      <section className={styles.hero}>
        <div className={`${styles.heroContent} container`}>
          <span className={styles.tagline}>New Summer Arrivals</span>
          <h1>Find Your Perfect Fit</h1>
          <p>Explore our premium curated apparel designed for ultimate styling comfort and modern tailoring.</p>
          <div className={styles.heroActions}>
            <Link to="/catalog" className="btn btn-primary">Shop The Catalog</Link>
            <Link to="/catalog?category=2" className="btn btn-secondary">Explore Women's</Link>
          </div>
        </div>
        <div className={styles.heroOverlay}></div>
      </section>

      {/* YourFits LIVE Shopping Section */}
      {!loadingStreams && liveStreams.length > 0 && (
        <section className={`${styles.liveSection} container`}>
          <div className={styles.sectionHeader} style={{ marginBottom: '32px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px' }}>
              <span className={styles.livePulse}></span>
              <h2 style={{ margin: 0 }}>YourFits LIVE Channels</h2>
            </div>
            <p style={{ marginTop: '8px' }}>Watch styling events, participate in chat discussions, and buy featured products in one tap!</p>
          </div>
          
          <div className={styles.liveGrid}>
            {liveStreams.map(stream => (
              <div key={stream.id} className={`${styles.liveCard} glass-panel`}>
                <div className={styles.liveThumbnail}>
                  <div className={styles.liveOverlayBadge}>
                    {stream.status === 'live' ? 'LIVE NOW' : stream.status.toUpperCase()}
                  </div>
                  <div className={styles.liveHost}>Host: {stream.host_name}</div>
                </div>
                <div className={styles.liveCardContent}>
                  <h3>{stream.title}</h3>
                  <p>{stream.description?.substring(0, 110)}...</p>
                  <Link to={`/live/${stream.id}`} className="btn btn-primary btn-sm" style={{ marginTop: '16px', display: 'inline-block', width: 'fit-content', textDecoration: 'none' }}>
                    {stream.status === 'live' ? 'Join Stream Room' : 'View Schedule / Replay'}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Category Grid Section */}

      <section className={`${styles.categoriesSection} container`}>
        <div className={styles.sectionHeader}>
          <h2>Shop By Category</h2>
          <p>Tailored selections for every aesthetic</p>
        </div>
        <div className="grid-3">
          {/* Category Men */}
          <Link
            to="/catalog?category=1"
            className={styles.categoryCard}
            style={{ backgroundImage: `url('https://images.unsplash.com/photo-1617137968427-85924c800a22?q=80&w=600&auto=format&fit=crop')` }}
          >
            <div className={styles.catContent}>
              <h3>Men's Collection</h3>
              <p className={styles.catSubtitle}>Apparel & Footwear <span>&rarr;</span></p>
            </div>
          </Link>

          {/* Category Women */}
          <Link
            to="/catalog?category=2"
            className={styles.categoryCard}
            style={{ backgroundImage: `url('https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=600&auto=format&fit=crop')` }}
          >
            <div className={styles.catContent}>
              <h3>Women's Collection</h3>
              <p className={styles.catSubtitle}>Dresses & Blouses <span>&rarr;</span></p>
            </div>
          </Link>

          {/* Category Accessories */}
          <Link
            to="/catalog?category=3"
            className={styles.categoryCard}
            style={{ backgroundImage: `url('https://images.unsplash.com/photo-1548036328-c9fa89d128fa?q=80&w=600&auto=format&fit=crop')` }}
          >
            <div className={styles.catContent}>
              <h3>Premium Accessories</h3>
              <p className={styles.catSubtitle}>Bags & Boots <span>&rarr;</span></p>
            </div>
          </Link>
        </div>
      </section>

      {/* "For You" Recommended Products Section */}
      <section className={`${styles.recommendedSection} container`}>
        <div className={styles.recommendedHeader}>
          <div className={styles.headerText}>
            <h2>For You</h2>
            <p>Curated recommendations just for you</p>
          </div>
          <div className={styles.scrollControls}>
            <button 
              type="button"
              onClick={() => scroll('left')} 
              className={styles.scrollArrow} 
              aria-label="Scroll Left"
            >
              <FiChevronLeft />
            </button>
            <button 
              type="button"
              onClick={() => scroll('right')} 
              className={styles.scrollArrow} 
              aria-label="Scroll Right"
            >
              <FiChevronRight />
            </button>
          </div>
        </div>

        {loading ? (
          <div className={styles.loader}>Loading recommendations...</div>
        ) : (
          <div ref={scrollContainerRef} className={styles.scrollContainer}>
            {featured.map(prod => (
              <Link key={prod.id} to={`/product/${prod.id}`} className={`${styles.productCard} glass-panel`}>
                <div className={styles.productImgContainer}>
                  <img src={prod.image_url} alt={prod.name} className={styles.productImg} />
                  <span className={styles.categoryBadge}>{prod.category_name}</span>
                </div>
                <div className={styles.productDetails}>
                  <h3>{prod.name}</h3>
                  <p className={styles.price}>{formatINR(prod.price)}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default HomePage;
