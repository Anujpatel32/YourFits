import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import styles from './AdminPage.module.css';
import { FiTrendingUp, FiShoppingBag, FiUsers, FiPlus, FiEdit2, FiTrash2, FiRefreshCw } from 'react-icons/fi';
import { formatINR } from '../utils/formatPrice';


const AdminPage = () => {
  const [activeTab, setActiveTab] = useState('products');
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);

  // Core Entity States
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [categories, setCategories] = useState([]);

  // Product Form Modal State
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null); // null means "creating"
  const [pName, setPName] = useState('');
  const [pDescription, setPDescription] = useState('');
  const [pPrice, setPPrice] = useState('');
  const [pCategory, setPCategory] = useState('');
  const [pStock, setPStock] = useState('');
  const [pImageUrl, setPImageUrl] = useState('');
  const [pSizes, setPSizes] = useState('S,M,L,XL');
  const [pColors, setPColors] = useState('White,Black,Grey');

  // Category Form State
  const [catName, setCatName] = useState('');

  // Livestream States
  const [livestreams, setLivestreams] = useState([]);
  const [showStreamModal, setShowStreamModal] = useState(false);
  const [sTitle, setSTitle] = useState('');
  const [sDescription, setSDescription] = useState('');
  const [sHostName, setSHostName] = useState('');
  const [sVideoUrl, setSVideoUrl] = useState('https://assets.mixkit.co/videos/preview/mixkit-girl-in-neon-sign-shop-choosing-clothes-34351-large.mp4');
  const [sScheduledAt, setSScheduledAt] = useState('');
  const [sSelectedProducts, setSSelectedProducts] = useState([]);


  // Fetch admin dashboard details
  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // 1. Fetch metrics
      const metricRes = await API.get('/admin/metrics');
      setMetrics(metricRes.data.metrics);

      // 2. Fetch products (admin view shows active & inactive)
      const prodRes = await API.get('/products?limit=100');
      setProducts(prodRes.data.products || []);

      // 3. Fetch orders
      const orderRes = await API.get('/admin/orders');
      setOrders(orderRes.data.orders || []);

      // 4. Fetch flat categories
      const catRes = await API.get('/categories');
      const flat = [];
      const process = (cats) => {
        cats.forEach(c => {
          flat.push(c);
          if (c.children && c.children.length > 0) {
            process(c.children);
          }
        });
      };
      process(catRes.data.categories || []);
      setCategories(flat);

      // 5. Fetch livestreams
      const streamRes = await API.get('/livestreams');
      setLivestreams(streamRes.data.livestreams || []);
    } catch (err) {
      console.error('Error fetching admin data:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  // --- Product Form Actions ---
  const handleOpenProductModal = (product = null) => {
    if (product) {
      setEditingProduct(product);
      setPName(product.name);
      setPDescription(product.description || '');
      setPPrice(product.price);
      setPCategory(product.category_id || '');
      setPStock(product.stock);
      setPImageUrl(product.image_url || '');
      setPSizes(product.attributes?.sizes?.join(',') || 'S,M,L,XL');
      setPColors(product.attributes?.colors?.join(',') || 'White,Black,Grey');
    } else {
      setEditingProduct(null);
      setPName('');
      setPDescription('');
      setPPrice('');
      setPCategory(categories[0]?.id || '');
      setPStock('100');
      setPImageUrl('https://picsum.photos/id/237/600/800');
      setPSizes('S,M,L,XL');
      setPColors('White,Black,Grey');
    }
    setShowProductModal(true);
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      name: pName,
      description: pDescription,
      price: parseFloat(pPrice),
      categoryId: parseInt(pCategory),
      stock: parseInt(pStock),
      imageUrl: pImageUrl,
      attributes: {
        sizes: pSizes.split(',').map(s => s.trim()),
        colors: pColors.split(',').map(c => c.trim())
      },
      isActive: true,
      variants: pSizes.split(',').map(size => ({
        size: size.trim(),
        color: pColors.split(',')[0].trim(), // sample generator
        stock: Math.floor(parseInt(pStock) / pSizes.split(',').length)
      }))
    };

    try {
      if (editingProduct) {
        await API.put(`/admin/products/${editingProduct.id}`, { ...payload, isActive: editingProduct.is_active });
      } else {
        await API.post('/admin/products', payload);
      }
      setShowProductModal(false);
      loadDashboardData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error processing product.');
    }
  };

  const handleDeactivateProduct = async (id) => {
    if (window.confirm('Are you sure you want to deactivate this product?')) {
      try {
        await API.delete(`/admin/products/${id}`);
        loadDashboardData();
      } catch (err) {
        alert('Deactivation failed.');
      }
    }
  };

  // --- Order Actions ---
  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await API.put(`/admin/orders/${orderId}/status`, { status: newStatus });
      loadDashboardData();
    } catch (err) {
      alert('Failed to update status.');
    }
  };

  // --- Category Actions ---
  const handleCategorySubmit = async (e) => {
    e.preventDefault();
    if (!catName) return;
    try {
      await API.post('/admin/categories', { name: catName, parentId: null });
      setCatName('');
      loadDashboardData();
    } catch (err) {
      alert('Category creation failed.');
    }
  };

  // --- Livestream Actions ---
  const handleStreamSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      title: sTitle,
      description: sDescription,
      hostName: sHostName,
      videoUrl: sVideoUrl,
      scheduledAt: sScheduledAt ? new Date(sScheduledAt).toISOString() : null,
      productIds: sSelectedProducts
    };

    try {
      await API.post('/livestreams', payload);
      setShowStreamModal(false);
      setSTitle('');
      setSDescription('');
      setSHostName('');
      setSVideoUrl('https://assets.mixkit.co/videos/preview/mixkit-girl-in-neon-sign-shop-choosing-clothes-34351-large.mp4');
      setSScheduledAt('');
      setSSelectedProducts([]);
      loadDashboardData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error creating livestream.');
    }
  };

  const handleProductSelectToggle = (id) => {
    setSSelectedProducts(prev =>
      prev.includes(id) ? prev.filter(pId => pId !== id) : [...prev, id]
    );
  };


  if (loading) return <div className={`${styles.loader} container`}>Retrieving admin metrics & lists...</div>;

  return (
    <div className={`${styles.adminPage} container fade-in`}>
      <div className={styles.header}>
        <h1>Admin Control Room</h1>
        <button onClick={loadDashboardData} className={`${styles.syncBtn} btn btn-secondary btn-sm`}>
          <FiRefreshCw /> Refresh Data
        </button>
      </div>

      {/* Metrics Row */}
      {metrics && (
        <div className={styles.metricsGrid}>
          <div className={`${styles.metricCard} glass-panel`}>
            <FiTrendingUp className={styles.metricIconRevenue} />
            <div>
              <h3>Total Revenue</h3>
              <p>{formatINR(metrics.revenue)}</p>
            </div>
          </div>
          <div className={`${styles.metricCard} glass-panel`}>
            <FiShoppingBag className={styles.metricIconOrders} />
            <div>
              <h3>Orders Placed</h3>
              <p>{metrics.ordersCount}</p>
            </div>
          </div>
          <div className={`${styles.metricCard} glass-panel`}>
            <FiUsers className={styles.metricIconUsers} />
            <div>
              <h3>Registered Customers</h3>
              <p>{metrics.usersCount}</p>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className={styles.tabBar}>
        <button
          className={`${styles.tabBtn} ${activeTab === 'products' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('products')}
        >
          Products CRUD
        </button>
        <button
          className={`${styles.tabBtn} ${activeTab === 'orders' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('orders')}
        >
          Orders Manager
        </button>
        <button
          className={`${styles.tabBtn} ${activeTab === 'categories' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('categories')}
        >
          Categories tree
        </button>
        <button
          className={`${styles.tabBtn} ${activeTab === 'livestreams' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('livestreams')}
        >
          Livestreams Manager
        </button>

      </div>

      {/* Content panes */}
      <div className={styles.contentPane}>
        {/* Products Pane */}
        {activeTab === 'products' && (
          <div className="fade-in">
            <div className={styles.paneHeader}>
              <h2>Catalog Management</h2>
              <button className="btn btn-primary btn-sm" onClick={() => handleOpenProductModal()}>
                <FiPlus /> Add New Product
              </button>
            </div>

            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Image</th>
                    <th>Product Name</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map(prod => (
                    <tr key={prod.id}>
                      <td><img src={prod.image_url} alt="" className={styles.tableImg} /></td>
                      <td><strong>{prod.name}</strong></td>
                      <td>{formatINR(prod.price)}</td>
                      <td>{prod.stock} items</td>
                      <td>
                        <span className={`${styles.statusLabel} ${prod.is_active ? styles.statusActive : styles.statusInactive}`}>
                          {prod.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <div className={styles.actionBtns}>
                          <button onClick={() => handleOpenProductModal(prod)} className={styles.editBtn} aria-label="Edit product">
                            <FiEdit2 />
                          </button>
                          {prod.is_active && (
                            <button onClick={() => handleDeactivateProduct(prod.id)} className={styles.deleteBtn} aria-label="Deactivate product">
                              <FiTrash2 />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Orders Pane */}
        {activeTab === 'orders' && (
          <div className="fade-in">
            <h2>Customer Orders Ledger</h2>
            <div className={styles.tableWrapper} style={{ marginTop: '20px' }}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Order Ref</th>
                    <th>Customer Name</th>
                    <th>Placed On</th>
                    <th>Grand Total</th>
                    <th>Current Status</th>
                    <th>Change Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map(order => (
                    <tr key={order.id}>
                      <td><strong>#YF-00{order.id}</strong></td>
                      <td>{order.user_name} ({order.user_email})</td>
                      <td>{new Date(order.created_at).toLocaleDateString()}</td>
                      <td>{formatINR(order.total)}</td>
                      <td>
                        <span className={`${styles.statusBadge} ${styles[order.status]}`}>
                          {order.status.toUpperCase()}
                        </span>
                      </td>
                      <td>
                        <select
                          aria-label="Change status"
                          className={styles.statusSelect}
                          value={order.status}
                          onChange={(e) => handleStatusChange(order.id, e.target.value)}
                        >
                          <option value="pending">Pending</option>
                          <option value="paid">Paid</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Categories Pane */}
        {activeTab === 'categories' && (
          <div className="fade-in">
            <h2>Category Registration</h2>
            <div className={styles.catGrid} style={{ marginTop: '24px' }}>
              <form onSubmit={handleCategorySubmit} className={`${styles.catForm} glass-panel`}>
                <h3>Register New Category</h3>
                <div className="form-group" style={{ marginTop: '16px' }}>
                  <label className="form-label" htmlFor="newCatName">Category Name</label>
                  <input
                    id="newCatName"
                    type="text"
                    className="form-input"
                    value={catName}
                    onChange={(e) => setCatName(e.target.value)}
                    placeholder="e.g., Summer Coats"
                    required
                  />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }}>
                  Create Category Option
                </button>
              </form>

              <div className={`${styles.catList} glass-panel`}>
                <h3>All Categories</h3>
                <ul className={styles.ulList} style={{ marginTop: '16px' }}>
                  {categories.map(cat => (
                    <li key={cat.id} className={styles.liItem}>
                      <span>{cat.name}</span>
                      <span className={styles.catIdLabel}>ID: {cat.id}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Livestreams Pane */}
        {activeTab === 'livestreams' && (
          <div className="fade-in">
            <div className={styles.paneHeader}>
              <h2>Livestreams Catalog</h2>
              <button className="btn btn-primary btn-sm" onClick={() => setShowStreamModal(true)}>
                <FiPlus /> Schedule New Stream
              </button>
            </div>

            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Title & Host</th>
                    <th>Video Loop Source</th>
                    <th>Schedule</th>
                    <th>Status</th>
                    <th>Control Panel</th>
                  </tr>
                </thead>
                <tbody>
                  {livestreams.map(stream => (
                    <tr key={stream.id}>
                      <td>
                        <strong>{stream.title}</strong>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Host: {stream.host_name}</div>
                      </td>
                      <td style={{ fontSize: '0.8rem', fontFamily: 'monospace', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {stream.video_url}
                      </td>
                      <td>
                        {stream.scheduled_at 
                          ? new Date(stream.scheduled_at).toLocaleString() 
                          : 'Ad-hoc (Instant)'}
                      </td>
                      <td>
                        <span className={`${styles.statusBadge} ${styles[stream.status] || ''}`}>
                          {stream.status.toUpperCase()}
                        </span>
                      </td>
                      <td>
                        <div className={styles.actionBtns}>
                          <Link to={`/admin/broadcaster/${stream.id}`} className="btn btn-primary btn-sm" style={{ padding: '6px 12px', fontSize: '0.78rem', fontWeight: '700', textDecoration: 'none', background: 'gold', color: '#000', border: 'none', borderRadius: '4px' }}>
                            Broadcaster
                          </Link>
                          <Link to={`/live/${stream.id}`} className="btn btn-secondary btn-sm" style={{ padding: '6px 12px', fontSize: '0.78rem', fontWeight: '700', textDecoration: 'none', borderRadius: '4px' }}>
                            Join Room
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>


      {/* Product Form Modal */}
      {showProductModal && (
        <div className={styles.modalOverlay} onClick={() => setShowProductModal(false)}>
          <form onSubmit={handleProductSubmit} className={`${styles.modalCard} glass-panel`} onClick={(e) => e.stopPropagation()}>
            <h2>{editingProduct ? 'Edit Catalog Product' : 'Add New Catalog Product'}</h2>
            
            <div className="form-group">
              <label className="form-label" htmlFor="prodName">Product Name</label>
              <input
                id="prodName"
                type="text"
                className="form-input"
                value={pName}
                onChange={(e) => setPName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="prodDesc">Description</label>
              <textarea
                id="prodDesc"
                className="form-input"
                value={pDescription}
                onChange={(e) => setPDescription(e.target.value)}
                style={{ height: '80px', resize: 'none' }}
              />
            </div>

            <div className={styles.modalFormRow}>
              <div className="form-group" style={{ flexGrow: 1 }}>
                <label className="form-label" htmlFor="prodPrice">Price (INR)</label>
                <input
                  id="prodPrice"
                  type="number"
                  step="0.01"
                  className="form-input"
                  value={pPrice}
                  onChange={(e) => setPPrice(e.target.value)}
                  required
                />
              </div>

              <div className="form-group" style={{ flexGrow: 1 }}>
                <label className="form-label" htmlFor="prodStock">Main Stock</label>
                <input
                  id="prodStock"
                  type="number"
                  className="form-input"
                  value={pStock}
                  onChange={(e) => setPStock(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="prodCategory">Category</label>
              <select
                id="prodCategory"
                className="form-input"
                value={pCategory}
                onChange={(e) => setPCategory(e.target.value)}
                required
              >
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="prodImgUrl">Product Image URL</label>
              <input
                id="prodImgUrl"
                type="text"
                className="form-input"
                value={pImageUrl}
                onChange={(e) => setPImageUrl(e.target.value)}
                required
              />
            </div>

            <div className={styles.modalFormRow}>
              <div className="form-group" style={{ flexGrow: 1 }}>
                <label className="form-label" htmlFor="prodSizes">Sizes (Comma separated)</label>
                <input
                  id="prodSizes"
                  type="text"
                  className="form-input"
                  value={pSizes}
                  onChange={(e) => setPSizes(e.target.value)}
                  placeholder="S,M,L"
                  required
                />
              </div>

              <div className="form-group" style={{ flexGrow: 1 }}>
                <label className="form-label" htmlFor="prodColors">Colors (Comma separated)</label>
                <input
                  id="prodColors"
                  type="text"
                  className="form-input"
                  value={pColors}
                  onChange={(e) => setPColors(e.target.value)}
                  placeholder="White,Black"
                  required
                />
              </div>
            </div>

            <div className={styles.modalActions}>
              <button type="submit" className="btn btn-primary">{editingProduct ? 'Save Product' : 'Register Product'}</button>
              <button type="button" onClick={() => setShowProductModal(false)} className="btn btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}
      {/* Stream Setup Modal */}
      {showStreamModal && (

        <div className={styles.modalOverlay} onClick={() => setShowStreamModal(false)}>
          <form onSubmit={handleStreamSubmit} className={`${styles.modalCard} glass-panel`} onClick={(e) => e.stopPropagation()} style={{ maxWidth: '640px' }}>
            <h2>Schedule & Setup Livestream</h2>
            
            <div className="form-group">
              <label className="form-label" htmlFor="streamTitle">Stream Title</label>
              <input
                id="streamTitle"
                type="text"
                className="form-input"
                value={sTitle}
                onChange={(e) => setSTitle(e.target.value)}
                placeholder="e.g. Summer Outfits Showcase"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="streamDesc">Description</label>
              <textarea
                id="streamDesc"
                className="form-input"
                value={sDescription}
                onChange={(e) => setSDescription(e.target.value)}
                placeholder="Details of what items will be stylized..."
                style={{ height: '80px', resize: 'none' }}
              />
            </div>

            <div className={styles.modalFormRow}>
              <div className="form-group" style={{ flexGrow: 1 }}>
                <label className="form-label" htmlFor="streamHost">Host Name</label>
                <input
                  id="streamHost"
                  type="text"
                  className="form-input"
                  value={sHostName}
                  onChange={(e) => setSHostName(e.target.value)}
                  placeholder="e.g. Priya"
                  required
                />
              </div>

              <div className="form-group" style={{ flexGrow: 1 }}>
                <label className="form-label" htmlFor="streamSchedule">Scheduled At (Leave blank for Live Now)</label>
                <input
                  id="streamSchedule"
                  type="datetime-local"
                  className="form-input"
                  value={sScheduledAt}
                  onChange={(e) => setSScheduledAt(e.target.value)}
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="streamVideo">Video Loop URL (.mp4)</label>
              <input
                id="streamVideo"
                type="text"
                className="form-input"
                value={sVideoUrl}
                onChange={(e) => setSVideoUrl(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Link Catalog Products to Stream</label>
              <div style={{ maxHeight: '160px', overflowY: 'auto', border: '1px solid var(--border-color)', borderRadius: '6px', padding: '10px', background: 'rgba(255,255,255,0.01)', display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '5px' }}>
                {products.map(prod => {
                  const isChecked = sSelectedProducts.includes(prod.id);
                  return (
                    <label key={prod.id} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleProductSelectToggle(prod.id)}
                      />
                      <span>{prod.name} (₹{prod.price})</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className={styles.modalActions}>
              <button type="submit" className="btn btn-primary">Create Live Channel</button>
              <button type="button" onClick={() => setShowStreamModal(false)} className="btn btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};


export default AdminPage;
