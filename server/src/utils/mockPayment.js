/**
 * Simulates a payment gateway response
 * 90% success rate, 10% failure rate
 * Returns a payment ID on success
 */
const processPayment = ({ amount, method }) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const isSuccess = Math.random() < 0.95; // Higher success rate for smooth testing, say 95%
      if (isSuccess) {
        resolve({
          success: true,
          paymentId: `mock_pay_${Date.now()}_${Math.floor(Math.random() * 100000)}`,
          message: 'Payment completed successfully via mock gateway.'
        });
      } else {
        resolve({
          success: false,
          paymentId: null,
          message: 'Mock payment declined. Please try again.'
        });
      }
    }, 1200); // 1.2s delay to simulate API roundtrip
  });
};

module.exports = {
  processPayment
};
