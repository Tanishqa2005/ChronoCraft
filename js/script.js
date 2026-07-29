['css/rebrand.css', 'css/cart.css'].forEach((href) => { const stylesheet = document.createElement('link'); stylesheet.rel = 'stylesheet'; stylesheet.href = href; document.head.append(stylesheet); });
const CART_KEY = 'beanBrewCart';
const readCart = () => JSON.parse(localStorage.getItem(CART_KEY) || '[]');
const cartCount = () => readCart().reduce((total, item) => total + item.quantity, 0);
const currentPage = location.pathname.split('/').pop() || 'index.html';
const toggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('nav');
if (toggle && navigation) toggle.addEventListener('click', () => { const open = navigation.classList.toggle('open'); toggle.setAttribute('aria-expanded', open); toggle.textContent = open ? '×' : '☰'; });
if (navigation && !navigation.querySelector('[href="cart.html"]')) { const cartLink = document.createElement('a'); cartLink.href = 'cart.html'; cartLink.className = 'cart-link'; navigation.append(cartLink); }
function updateCartBadge() { const count = cartCount(); document.querySelectorAll('.cart-link').forEach((link) => { link.textContent = `Cart (${count})`; }); document.querySelectorAll('.menu-cart-count').forEach((badge) => { badge.textContent = count; }); }
updateCartBadge();
document.querySelectorAll('nav a').forEach((link) => { if (link.getAttribute('href') === currentPage) link.classList.add('active'); });
document.querySelectorAll('.brand').forEach((brand) => { brand.innerHTML = 'CHRONO<span>CRAFT</span>'; });
if (currentPage === 'contact.html') document.querySelectorAll('a[href^="mailto:"]').forEach((link) => { link.href = 'mailto:hello@chronocraft.com'; link.textContent = 'hello@chronocraft.com'; });
const observer = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) { entry.target.classList.add('visible'); observer.unobserve(entry.target); } }), { threshold: .14 });
document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));
