const bookingForm = document.getElementById('booking-form');
if (bookingForm) bookingForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const bookings = JSON.parse(localStorage.getItem('beanBrewBookings') || '[]');
  bookings.push(Object.fromEntries(new FormData(bookingForm)));
  localStorage.setItem('beanBrewBookings', JSON.stringify(bookings));
  bookingForm.querySelector('.form-message').textContent = 'Your table is reserved. We look forward to seeing you!';
  bookingForm.reset();
});
