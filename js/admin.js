function storedCount(key) { return JSON.parse(localStorage.getItem(key) || '[]').length; }
document.getElementById('order-count').textContent = storedCount('beanBrewOrders');
document.getElementById('booking-count').textContent = storedCount('beanBrewBookings');
document.getElementById('review-count').textContent = storedCount('beanBrewReviews');
document.getElementById('clear-data').addEventListener('click', () => {
  ['beanBrewOrders', 'beanBrewBookings', 'beanBrewReviews'].forEach((key) => localStorage.removeItem(key));
  location.reload();
});
