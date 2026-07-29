const orderForm = document.getElementById('order-form');
if (orderForm) orderForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const orders = JSON.parse(localStorage.getItem('beanBrewOrders') || '[]');
  orders.push(Object.fromEntries(new FormData(orderForm)));
  localStorage.setItem('beanBrewOrders', JSON.stringify(orders));
  orderForm.querySelector('.form-message').textContent = 'Your build request has been received. We will be in touch shortly.';
  orderForm.reset();
});
