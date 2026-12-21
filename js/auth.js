/* ==========================================================================
   AUCTION HOUSE — Authentication Module (Login & Registration)
   ========================================================================== */

(function () {
  function initRoleSelector() {
    document.querySelectorAll('.role-option').forEach((label) => {
      const input = label.querySelector('input[type="radio"]');
      if (!input) return;
      if (input.checked) label.classList.add('selected');
      label.addEventListener('click', () => {
        document.querySelectorAll('.role-option').forEach((l) => l.classList.remove('selected'));
        label.classList.add('selected');
        input.checked = true;
      });
    });
  }

  function initLoginForm() {
    const form = document.getElementById('loginForm');
    if (!form) return;

    // Quick-fill demo credentials
    document.querySelectorAll('[data-demo-fill]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const type = btn.getAttribute('data-demo-fill');
        form.email.value = type === 'seller' ? 'seller@auctionhouse.com' : 'bidder@auctionhouse.com';
        form.password.value = 'Password123';
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = form.email.value.trim().toLowerCase();
      const password = form.password.value;
      const errEl = document.getElementById('loginError');
      if (errEl) errEl.textContent = '';

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        if (errEl) errEl.textContent = 'Please enter a valid email address.';
        return;
      }
      if (!password || password.length < 6) {
        if (errEl) errEl.textContent = 'Password must be at least 6 characters.';
        return;
      }

      const users = Storage.getUsers();
      const user = users.find((u) => u.email.toLowerCase() === email && u.password === password);

      if (!user) {
        if (errEl) errEl.textContent = 'Invalid email or password. Try the demo accounts below.';
        AH.showToast('Authentication failed. Check your credentials.', 'error');
        return;
      }

      Storage.setCurrentUser(user);
      AH.showToast(`Welcome back, ${user.name}!`, 'success', 'Signed In');

      const params = new URLSearchParams(window.location.search);
      const next = params.get('redirect');
      const target =
        next || (user.role === 'seller' ? 'seller-dashboard.html' : 'bidder-dashboard.html');
      setTimeout(() => (window.location.href = target), 500);
    });
  }

  function initRegisterForm() {
    const form = document.getElementById('registerForm');
    if (!form) return;
    initRoleSelector();

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.name.value.trim();
      const email = form.email.value.trim().toLowerCase();
      const password = form.password.value;
      const confirm = form.confirmPassword.value;
      const role = form.role.value || 'bidder';
      const errEl = document.getElementById('registerError');
      if (errEl) errEl.textContent = '';

      if (name.length < 2) {
        if (errEl) errEl.textContent = 'Please enter your full name.';
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        if (errEl) errEl.textContent = 'Please enter a valid email address.';
        return;
      }
      if (password.length < 6) {
        if (errEl) errEl.textContent = 'Password must be at least 6 characters long.';
        return;
      }
      if (password !== confirm) {
        if (errEl) errEl.textContent = 'Passwords do not match.';
        return;
      }

      const users = Storage.getUsers();
      if (users.some((u) => u.email.toLowerCase() === email)) {
        if (errEl) errEl.textContent = 'An account with this email already exists.';
        return;
      }

      const newUser = {
        id: 'usr-' + Date.now(),
        name,
        email,
        password,
        role,
        phone: '',
        city: '',
        verified: false,
        company: role === 'seller' ? `${name} Gallery` : '',
        joinedAt: new Date().toISOString().slice(0, 10)
      };

      users.push(newUser);
      Storage.saveUsers(users);
      Storage.setCurrentUser(newUser);
      Storage.addNotification(
        newUser.id,
        'Welcome to Auction House',
        `Your ${role} account is ready. Explore exclusive lots and start participating.`,
        'success'
      );

      AH.showToast(`Account created as ${role}. Welcome, ${name}!`, 'success');
      const target = role === 'seller' ? 'seller-dashboard.html' : 'bidder-dashboard.html';
      setTimeout(() => (window.location.href = target), 600);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initLoginForm();
    initRegisterForm();
  });
})();
