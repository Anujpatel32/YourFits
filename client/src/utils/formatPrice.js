/**
 * Format a number as Indian Rupee price.
 * Example: 1499 → ₹1,499
 */
export const formatINR = (amount) => {
  const num = Math.round(parseFloat(amount));
  return `₹${num.toLocaleString('en-IN')}`;
};
