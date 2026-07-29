const cartContent = document.getElementById('cart-content');
const money = (amount) => `₹${amount.toLocaleString('en-IN')}`;

function renderCart() {
  const cart = readCart();
  if (!cart.length) {
    cartContent.innerHTML = '<section class="empty-cart"><span>⌚</span><h2>Your custom build is waiting</h2><p>Choose your case, dial, and strap to start creating your watch.</p><a class="button" href="menu.html">Customise your watch</a></section>';
    return;
  }
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  cartContent.innerHTML = `<section class="cart-items">${cart.map((item, index) => `<article class="cart-item"><div><h2>${item.name}</h2><p>${money(item.price)} each</p></div><div class="quantity-controls"><button data-action="decrease" data-index="${index}" aria-label="Decrease quantity">−</button><span>${item.quantity}</span><button data-action="increase" data-index="${index}" aria-label="Increase quantity">+</button></div><strong>${money(item.price * item.quantity)}</strong><button class="remove-item" data-action="remove" data-index="${index}">Remove</button></article>`).join('')}</section><aside class="bill-card"><p class="eyebrow">YOUR CUSTOM BUILD</p><div><span>Components total</span><strong>${money(total)}</strong></div><div><span>Design consultation</span><strong>Included</strong></div><div class="bill-total"><span>Estimated total</span><strong>${money(total)}</strong></div><button id="checkout" class="button">Request this build <span>→</span></button></aside>`;
}

cartContent.addEventListener('click', (event) => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const cart = readCart(); const index = Number(button.dataset.index); const action = button.dataset.action;
  if (action === 'increase') cart[index].quantity += 1;
  if (action === 'decrease') cart[index].quantity -= 1;
  if (action === 'remove' || cart[index].quantity < 1) cart.splice(index, 1);
  localStorage.setItem(CART_KEY, JSON.stringify(cart)); updateCartBadge(); renderCart();
});

cartContent.addEventListener('click', (event) => { if (event.target.id === 'checkout') { localStorage.removeItem(CART_KEY); updateCartBadge(); renderCart(); alert('Thank you! Your custom watch request has been received.'); } });
renderCart();
