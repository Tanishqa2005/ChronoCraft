async function submitCredentials(form, endpoint) {
  const message = form.querySelector('.form-message');
  message.textContent = 'Please wait…';
  const response = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(form))) });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Unable to continue.');
  message.textContent = 'Success! Opening your profile…';
  location.href = 'profile.html';
}

['login-form', 'register-form'].forEach((id) => {
  const form = document.getElementById(id);
  if (!form) return;
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    try { await submitCredentials(form, id === 'login-form' ? '/api/login' : '/api/register'); }
    catch (error) {
      form.querySelector('.form-message').textContent = location.protocol === 'file:'
        ? 'Start the backend with “npm start”, then open http://localhost:3000.'
        : error.message;
    }
  });
});

const profileName = document.getElementById('profile-name');
if (profileName) {
  fetch('/api/me').then(async (response) => {
    if (!response.ok) throw new Error();
    const { user } = await response.json();
    profileName.textContent = user.name;
    document.getElementById('profile-email').textContent = user.email;
  }).catch(() => { location.href = 'login.html'; });
}

const logoutButton = document.getElementById('logout-button');
if (logoutButton) logoutButton.addEventListener('click', async () => { await fetch('/api/logout', { method: 'POST' }); location.href = 'index.html'; });
