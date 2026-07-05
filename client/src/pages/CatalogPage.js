import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import API from '../api/axios';
import styles from './CatalogPage.module.css';
import { FiSliders, FiSearch } from 'react-icons/fi';
import { formatINR } from '../utils/formatPrice';

const CatalogPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  // States mirroring query params
  const [searchTerm, setSearchTerm] = useState(searchParams.get('q') || '');
  const [selectedCat, setSelectedCat] = useState(searchParams.get('category') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [selectedSize, setSelectedSize] = useState(searchParams.get('size') || '');
  const [selectedColor, setSelectedColor] = useState(searchParams.get('color') || '');
  const [sortOrder, setSortOrder] = useState(searchParams.get('sort') || 'newest');
  const [page, setPage] = useState(parseInt(searchParams.get('page')) || 1);
  const [showFilters, setShowFilters] = useState(false);

  // Load flat categories on startup
  useEffect(() => {
    const fetchCats = async () => {
      try {
        const res = await API.get('/categories');
        // categories endpoint returns nested tree, we flatten it for simple catalog listing
        const flat = [];
        const process = (cats) => {
          cats.forEach(c => {
            flat.push({ id: c.id, name: c.name });
            if (c.children && c.children.length > 0) {
              process(c.children);
            }
          });
        };
        process(res.data.categories || []);
        setCategories(flat);
      } catch (err) {
        console.error('Error fetching categories:', err.message);
      }
    };
    fetchCats();
  }, []);

  // Query API whenever parameters change
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams();
        if (selectedCat) queryParams.append('category', selectedCat);
        if (minPrice) queryParams.append('minPrice', minPrice);
        if (maxPrice) queryParams.append('maxPrice', maxPrice);
        if (selectedSize) queryParams.append('size', selectedSize);
        if (selectedColor) queryParams.append('color', selectedColor);
        if (sortOrder) queryParams.append('sort', sortOrder);
        queryParams.append('page', page);
        queryParams.append('limit', 9); // 9 products per page

        let url = '/products';
        if (searchTerm) {
          url = '/products/search';
          queryParams.append('q', searchTerm);
        }

        const res = await API.get(`${url}?${queryParams.toString()}`);
        setProducts(res.data.products || []);
        setTotal(res.data.total || 0);
      } catch (err) {
        console.error('Error fetching products:', err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [selectedCat, minPrice, maxPrice, selectedSize, selectedColor, sortOrder, page, searchTerm]);

  // Sync state when URL params change (e.g. clicking Men in Footer)
  useEffect(() => {
    setSelectedCat(searchParams.get('category') || '');
    setSearchTerm(searchParams.get('q') || '');
    setMinPrice(searchParams.get('minPrice') || '');
    setMaxPrice(searchParams.get('maxPrice') || '');
    setSelectedSize(searchParams.get('size') || '');
    setSelectedColor(searchParams.get('color') || '');
    setSortOrder(searchParams.get('sort') || 'newest');
    setPage(parseInt(searchParams.get('page')) || 1);
  }, [searchParams]);

  const updateSearchParam = (name, value) => {
    if (value) {
      searchParams.set(name, value);
    } else {
      searchParams.delete(name);
    }
    searchParams.set('page', '1'); // Reset to page 1 on filter change
    setSearchParams(searchParams);
    setPage(1);
  };

  const handleFilterSubmit = (e) => {
    if (e) e.preventDefault();
    const params = {};
    if (searchTerm) params.q = searchTerm;
    if (selectedCat) params.category = selectedCat;
    if (minPrice) params.minPrice = minPrice;
    if (maxPrice) params.maxPrice = maxPrice;
    if (selectedSize) params.size = selectedSize;
    if (selectedColor) params.color = selectedColor;
    params.sort = sortOrder;
    params.page = 1; // Reset to page 1 on filter
    setSearchParams(params);
    setPage(1);
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setSelectedCat('');
    setMinPrice('');
    setMaxPrice('');
    setSelectedSize('');
    setSelectedColor('');
    setSortOrder('newest');
    setSearchParams({});
    setPage(1);
  };

  const handlePageChange = (newPage) => {
    setPage(newPage);
    searchParams.set('page', newPage);
    setSearchParams(searchParams);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const totalPages = Math.ceil(total / 9);

  return (
    <div className={`${styles.catalogPage} container fade-in`}>
      {/* Search & Header Section */}
      <div className={styles.header}>
        <h1>Shop the Catalog</h1>
        <form onSubmit={handleFilterSubmit} className={styles.searchBar}>
          <input
            type="text"
            className="form-input"
            placeholder="Search products by name or style..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" aria-label="Search">
            <FiSearch />
          </button>
        </form>
      </div>

      <div className={`${styles.contentLayout} ${showFilters ? styles.filtersOpen : ''}`}>
        {/* Sidebar Filters */}
        {showFilters && (
          <aside className={`${styles.filterSidebar} glass-panel fade-in`}>
            <div className={styles.sidebarHeader}>
              <FiSliders />
              <h2>Filters</h2>
              <button className={styles.clearBtn} onClick={handleClearFilters}>Clear All</button>
            </div>

            <form onSubmit={handleFilterSubmit}>
              {/* Category Select */}
              <div className="form-group">
                <label className="form-label" htmlFor="catSelect">Category</label>
                <select
                  id="catSelect"
                  className="form-input"
                  value={selectedCat}
                  onChange={(e) => {
                    setSelectedCat(e.target.value);
                    updateSearchParam('category', e.target.value);
                  }}
                >
                  <option value="">All Categories</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              {/* Price Filter */}
              <div className="form-group">
                <label className="form-label">Price Range (₹)</label>
                <div className={styles.priceInputs}>
                  <input
                    type="number"
                    aria-label="Min Price"
                    className="form-input"
                    placeholder="Min"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    onBlur={(e) => updateSearchParam('minPrice', e.target.value)}
                  />
                  <span>-</span>
                  <input
                    type="number"
                    aria-label="Max Price"
                    className="form-input"
                    placeholder="Max"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    onBlur={(e) => updateSearchParam('maxPrice', e.target.value)}
                  />
                </div>
              </div>

              {/* Size Filter */}
              <div className="form-group">
                <label className="form-label" htmlFor="sizeSelect">Size</label>
                <select
                  id="sizeSelect"
                  className="form-input"
                  value={selectedSize}
                  onChange={(e) => {
                    setSelectedSize(e.target.value);
                    updateSearchParam('size', e.target.value);
                  }}
                >
                  <option value="">All Sizes</option>
                  {['XS', 'S', 'M', 'L', 'XL', 'XXL', '8', '9', '10', '11'].map(sz => (
                    <option key={sz} value={sz}>{sz}</option>
                  ))}
                </select>
              </div>

              {/* Color Filter */}
              <div className="form-group">
                <label className="form-label" htmlFor="colorSelect">Color</label>
                <select
                  id="colorSelect"
                  className="form-input"
                  value={selectedColor}
                  onChange={(e) => {
                    setSelectedColor(e.target.value);
                    updateSearchParam('color', e.target.value);
                  }}
                >
                  <option value="">All Colors</option>
                  {['White', 'Black', 'Navy', 'Grey', 'Cream', 'Charcoal', 'Blue', 'Beige', 'Red Floral', 'Blue Floral', 'Emerald Green', 'Tan Leather', 'Black Leather'].map(col => (
                    <option key={col} value={col}>{col}</option>
                  ))}
                </select>
              </div>
            </form>
          </aside>
        )}


        {/* Catalog List */}
        <main className={styles.catalogMain}>
          <div className={styles.resultsToolbar}>
            <p className={styles.resultsCount}>{total} products found</p>
            
            <div className={styles.toolbarActions}>
              <button 
                type="button" 
                className={`btn btn-secondary ${styles.filterToggleBtn} ${showFilters ? styles.active : ''}`}
                onClick={() => setShowFilters(!showFilters)}
              >
                <FiSliders /> {showFilters ? 'Hide Filters' : 'Filters'}
              </button>

              <div className={styles.sortWrapper}>
                <label htmlFor="sortSelect">Sort By:</label>
                <select
                  id="sortSelect"
                  className="form-input"
                  value={sortOrder}
                  onChange={(e) => {
                    setSortOrder(e.target.value);
                    searchParams.set('sort', e.target.value);
                    setSearchParams(searchParams);
                  }}
                >
                  <option value="newest">Newest First</option>
                  <option value="price_asc">Price: Low to High</option>
                  <option value="price_desc">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>

          {loading ? (
            <div className={styles.loader}>Searching items...</div>
          ) : products.length === 0 ? (
            <div className={styles.noResults}>
              <h3>No Products Match Your Search</h3>
              <p>Try resetting filters, adjusting price ranges, or searching for other items.</p>
              <button className="btn btn-secondary" onClick={handleClearFilters}>Reset Catalog</button>
            </div>
          ) : (
            <>
              <div className="grid-3">
                {products.map(prod => (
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

              {/* Pagination */}
              {totalPages > 1 && (
                <div className={styles.pagination}>
                  <button
                    className="btn btn-secondary btn-sm"
                    disabled={page === 1}
                    onClick={() => handlePageChange(page - 1)}
                  >
                    Previous
                  </button>
                  <span className={styles.pageInfo}>Page {page} of {totalPages}</span>
                  <button
                    className="btn btn-secondary btn-sm"
                    disabled={page === totalPages}
                    onClick={() => handlePageChange(page + 1)}
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default CatalogPage;
