const reviewForm = document.getElementById('review-form');
if (reviewForm) reviewForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const reviews = JSON.parse(localStorage.getItem('beanBrewReviews') || '[]');
  reviews.push(Object.fromEntries(new FormData(reviewForm)));
  localStorage.setItem('beanBrewReviews', JSON.stringify(reviews));
  reviewForm.querySelector('.form-message').textContent = 'Thank you—your review means a lot to us!';
  reviewForm.reset();
});
