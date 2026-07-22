export const calculateDeliveryCharge = (subtotal, isFirstOrder = false) => {
  if (subtotal >= 500 || isFirstOrder) {
    return 0;
  }
  if (subtotal <= 100) return 20;
  if (subtotal <= 250) return 30;
  if (subtotal <= 499) return 50;
  return 50;
};

export const getDeliveryChargeLabel = (subtotal, isFirstOrder = false) => {
  if (isFirstOrder) return 'FREE (First Order)';
  if (subtotal >= 500) return 'FREE (Order above ₹500)';
  const charge = calculateDeliveryCharge(subtotal, isFirstOrder);
  return `₹${charge}`;
};
