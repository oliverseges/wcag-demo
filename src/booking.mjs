export function emptyBooking() {
  return { name: '', email: '', quantity: '1' };
}

export function validateBooking(booking) {
  const errors = {};
  if (!booking.name.trim() || booking.name.length > 100) errors.name = 'booking.requiredName';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(booking.email) || booking.email.length > 254) {
    errors.email = 'booking.invalidEmail';
  }
  if (!/^[1-4]$/.test(booking.quantity)) errors.quantity = 'booking.invalidQuantity';
  return errors;
}
