import React, { createContext, useState, useEffect, useContext } from 'react';
import { useAuth } from './AuthContext';
import API from '../api/axios';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch cart items when user logs in
  useEffect(() => {
    const fetchCart = async () => {
      if (user && user.role !== 'admin') {
        setLoading(true);
        try {
          const res = await API.get('/cart');
          setCartItems(res.data.items || []);
        } catch (error) {
          console.error('Error fetching cart:', error.message);
        } finally {
          setLoading(false);
        }
      } else {
        setCartItems([]);
      }
    };

    fetchCart();
  }, [user]);

  const addToCart = async (productId, quantity, size, color) => {
    if (!user) return { success: false, message: 'Authenticate to add items.' };
    try {
      const res = await API.post('/cart/items', { productId, quantity, size, color });
      setCartItems(res.data.items || []);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Error adding item.'
      };
    }
  };

  const updateQuantity = async (cartItemId, quantity) => {
    try {
      const res = await API.put(`/cart/items/${cartItemId}`, { quantity });
      setCartItems(res.data.items || []);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Error updating quantity.'
      };
    }
  };

  const removeFromCart = async (cartItemId) => {
    try {
      const res = await API.delete(`/cart/items/${cartItemId}`);
      setCartItems(res.data.items || []);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Error removing item.'
      };
    }
  };

  const clearCart = async () => {
    try {
      const res = await API.delete('/cart');
      setCartItems(res.data.items || []);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Error clearing cart.'
      };
    }
  };

  const getCartTotal = () => {
    return cartItems.reduce((sum, item) => sum + parseFloat(item.price) * item.quantity, 0);
  };

  const getCartCount = () => {
    return cartItems.reduce((sum, item) => sum + item.quantity, 0);
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        loading,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        getCartTotal,
        getCartCount
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
