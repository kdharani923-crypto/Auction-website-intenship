/* ==========================================================================
   AUCTION HOUSE — Core UI, Navigation, Theme, Timers & Shared Helpers
   ========================================================================== */

(function (window) {
  function escapeHTML(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatCurrency(num) {
    const val = Number(num) || 0;
    return '$' + val.toLocaleString('en-US', { maximumFractionDigits: 0 });
  }

  function formatDateTime(ts) {
    return new Date(ts).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function formatTimeAgo(ts) {
    const diff = Math.max(0, Date.now() - ts);
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
  }

  function getInitials(name) {
    return String(name || 'AH')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join('');
  }

  function getRemainingParts(endTime) {
    const diff = endTime - Date.now();
    if (diff <= 0) {
      return { ended: true, days: 0, hours: 0, minutes: 0, seconds: 0, text: 'Auction Ended' };
    }
    const days = Math.floor(diff / (24 * 3600000));
    const hours = Math.floor((diff % (24 * 3600000)) / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);
    const pad = (n) => String(n).padStart(2, '0');
    const text =
      days > 0
        ? `${days}d ${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`
        : `${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;
    return { ended: false, days, hours, minutes, seconds, text };
  }

  // Toast Notifications
  function showToast(message, type = 'info', title = '') {
    let container = document.querySelector('.toast-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    const icons = {
      success: 'fa-circle-check',
      error: 'fa-circle-exclamation',
      warning: 'fa-triangle-exclamation',
      info: 'fa-bell'
    };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <i class="fa-solid ${icons[type] || icons.info}"></i>
      <div>
        ${title ? `<strong style="display:block;margin-bottom:2px;">${escapeHTML(title)}</strong>` : ''}
        <span>${escapeHTML(message)}</span>
      </div>
    `;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(30px)';
      toast.style.transition = 'all 0.25s ease';
      setTimeout(() => toast.remove(), 260);
    }, 3800);
  }

  // Theme Management
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
      btn.innerHTML = theme === 'dark'
        ? '<i class="fa-solid fa-sun"></i>'
        : '<i class="fa-solid fa-moon"></i>';
    });
  }

  function initTheme() {
    applyTheme(Storage.getTheme());
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-theme-toggle]');
      if (!btn) return;
      const next = Storage.getTheme() === 'dark' ? 'light' : 'dark';
      Storage.setTheme(next);
      applyTheme(next);
      showToast(`${next === 'dark' ? 'Dark' : 'Light'} theme activated.`, 'info');
    });
  }

  // Current page filename
  function getActivePage() {
    const path = window.location.pathname.split('/').pop();
    return path || 'index.html';
  }

  // Render Header & Mobile Drawer
  function renderHeader() {
    const target = document.getElementById('site-header');
    if (!target) return;
    const active = getActivePage();
    const user = Storage.getCurrentUser();
    const notifs = user ? Storage.getNotifications(user.id) : [];
    const unreadCount = notifs.filter((n) => !n.read).length;

    const links = [
      { href: 'index.html', label: 'Home' },
      { href: 'auctions.html', label: 'Auctions' },
      { href: 'register-to-bid.html', label: 'Register to Bid' },
      { href: 'about.html', label: 'About' },
      { href: 'blog.html', label: 'Journal' },
      { href: 'contact.html', label: 'Contact' }
    ];

    const navHtml = links
      .map(
        (l) => `<a href="${l.href}" class="${active === l.href ? 'active' : ''}">${l.label}</a>`
      )
      .join('');

    const dashboardHref = user && user.role === 'seller' ? 'seller-dashboard.html' : 'bidder-dashboard.html';
    const dashboardLabel = user && user.role === 'seller' ? 'Seller Dashboard' : 'Bidder Dashboard';

    const authHtml = user
      ? `
        <div class="user-menu-wrap">
          <button class="icon-btn" id="notifToggleBtn" aria-label="Notifications" title="Notifications">
            <i class="fa-regular fa-bell"></i>
            ${unreadCount > 0 ? `<span class="dot-badge" id="notifCount">${unreadCount}</span>` : ''}
          </button>
          <div class="dropdown-panel notif-panel" id="notifPanel">
            <div class="dropdown-header" style="display:flex;justify-content:space-between;align-items:center;">
              <strong>Notifications</strong>
              <button type="button" id="markReadBtn" style="font-size:0.75rem;color:var(--gold-dark);font-weight:600;">Mark all read</button>
            </div>
            ${
              notifs.length
                ? notifs
                    .slice(0, 6)
                    .map(
                      (n) => `
                  <div class="notif-item ${n.read ? '' : 'unread'}">
                    <strong>${escapeHTML(n.title)}</strong>
                    <div>${escapeHTML(n.message)}</div>
                    <small>${formatTimeAgo(n.timestamp)}</small>
                  </div>`
                    )
                    .join('')
                : '<p style="padding:14px;text-align:center;color:var(--text-muted);font-size:0.84rem;">No notifications yet.</p>'
            }
          </div>
        </div>
        <div class="user-menu-wrap">
          <button class="user-pill" id="userMenuBtn" aria-label="Account Menu">
            <span class="user-avatar-sm">${escapeHTML(getInitials(user.name))}</span>
            <span class="btn-text-hide">${escapeHTML(user.name.split(' ')[0])}</span>
            <i class="fa-solid fa-chevron-down" style="font-size:0.7rem;color:var(--text-muted);"></i>
          </button>
          <div class="dropdown-panel" id="userDropdown">
            <div class="dropdown-header">
              <strong>${escapeHTML(user.name)}</strong>
              <span>${escapeHTML(user.role)} Account</span>
            </div>
            <a href="${dashboardHref}" class="dropdown-item">
              <i class="fa-solid fa-gauge-high"></i> ${dashboardLabel}
            </a>
            <a href="bidder-dashboard.html" class="dropdown-item">
              <i class="fa-regular fa-heart"></i> My Watchlist
            </a>
            <a href="seller-dashboard.html" class="dropdown-item">
              <i class="fa-solid fa-gavel"></i> Manage Listings
            </a>
            <button type="button" class="dropdown-item danger" id="logoutBtn">
              <i class="fa-solid fa-right-from-bracket"></i> Sign Out
            </button>
          </div>
        </div>
      `
      : `
        <a href="login.html" class="btn btn-outline btn-sm btn-text-hide">Sign In</a>
        <a href="register.html" class="btn btn-primary btn-sm">Join</a>
      `;

    target.innerHTML = `
      <div class="announcement-bar">
        <div class="container">
          <span><i class="fa-solid fa-crown" style="color:var(--gold);margin-right:6px;"></i> Autumn–Winter Evening Catalogue Now Open for Live Bidding</span>
          <a href="auctions.html?premium=1">Explore Premium Lots <i class="fa-solid fa-arrow-right"></i></a>
        </div>
      </div>
      <div class="container">
        <nav class="navbar" aria-label="Primary Navigation">
          <a href="index.html" class="brand">
            <span class="brand-mark"><i class="fa-solid fa-gavel"></i></span>
            <span class="brand-text">
              AUCTION HOUSE
              <small>Est. Fine Sales</small>
            </span>
          </a>
          <div class="nav-links">${navHtml}</div>
          <div class="nav-actions">
            <button class="icon-btn" data-theme-toggle aria-label="Toggle theme"></button>
            ${authHtml}
            <button class="mobile-toggle" id="mobileMenuBtn" aria-label="Open menu">
              <i class="fa-solid fa-bars"></i>
            </button>
          </div>
        </nav>
      </div>
      <div class="mobile-drawer" id="mobileDrawer">
        <div class="mobile-drawer-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span class="brand" style="font-size:1.1rem;">
              <span class="brand-mark" style="width:32px;height:32px;"><i class="fa-solid fa-gavel"></i></span>
              AUCTION HOUSE
            </span>
            <button class="icon-btn" id="mobileCloseBtn" aria-label="Close menu"><i class="fa-solid fa-xmark"></i></button>
          </div>
          <div class="mobile-drawer-links">
            ${navHtml}
            ${
              user
                ? `<a href="${dashboardHref}">${dashboardLabel}</a>
                   <a href="#" id="mobileLogoutBtn" style="color:var(--danger);">Sign Out</a>`
                : `<a href="login.html">Sign In</a>
                   <a href="register.html">Create Account</a>`
            }
          </div>
        </div>
      </div>
    `;

    applyTheme(Storage.getTheme());

    // Bind dropdowns & mobile drawer
    const mobileDrawer = document.getElementById('mobileDrawer');
    document.getElementById('mobileMenuBtn')?.addEventListener('click', () => mobileDrawer.classList.add('open'));
    document.getElementById('mobileCloseBtn')?.addEventListener('click', () => mobileDrawer.classList.remove('open'));
    mobileDrawer?.addEventListener('click', (e) => {
      if (e.target === mobileDrawer) mobileDrawer.classList.remove('open');
    });

    const userBtn = document.getElementById('userMenuBtn');
    const userDrop = document.getElementById('userDropdown');
    const notifBtn = document.getElementById('notifToggleBtn');
    const notifPanel = document.getElementById('notifPanel');

    userBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      notifPanel?.classList.remove('open');
      userDrop?.classList.toggle('open');
    });

    notifBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      userDrop?.classList.remove('open');
      notifPanel?.classList.toggle('open');
    });

    document.getElementById('markReadBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      if (!user) return;
      Storage.markNotificationsRead(user.id);
      renderHeader();
      showToast('All notifications marked as read.', 'success');
    });

    document.addEventListener('click', () => {
      userDrop?.classList.remove('open');
      notifPanel?.classList.remove('open');
    });

    const handleLogout = (e) => {
      e.preventDefault();
      Storage.setCurrentUser(null);
      showToast('You have been signed out.', 'info');
      setTimeout(() => (window.location.href = 'index.html'), 450);
    };
    document.getElementById('logoutBtn')?.addEventListener('click', handleLogout);
    document.getElementById('mobileLogoutBtn')?.addEventListener('click', handleLogout);
  }

  // Render Footer
  function renderFooter() {
    const target = document.getElementById('site-footer');
    if (!target) return;
    target.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div>
            <a href="index.html" class="brand footer-brand">
              <span class="brand-mark"><i class="fa-solid fa-gavel"></i></span>
              <span class="brand-text">
                AUCTION HOUSE
                <small style="color:var(--gold);">Fine Auctions</small>
              </span>
            </a>
            <p style="font-size:0.9rem;line-height:1.7;margin:12px 0 18px;max-width:320px;">
              A premier online saleroom connecting discerning collectors and global estates with extraordinary works of art, timepieces, jewelry, and classic automobiles.
            </p>
            <div class="social-links">
              <a href="https://instagram.com" target="_blank" rel="noopener" aria-label="Instagram" style="background:rgba(255,255,255,0.06);border-color:rgba(255,255,255,0.16);color:#fff;"><i class="fa-brands fa-instagram"></i></a>
              <a href="https://twitter.com" target="_blank" rel="noopener" aria-label="Twitter" style="background:rgba(255,255,255,0.06);border-color:rgba(255,255,255,0.16);color:#fff;"><i class="fa-brands fa-x-twitter"></i></a>
              <a href="https://linkedin.com" target="_blank" rel="noopener" aria-label="LinkedIn" style="background:rgba(255,255,255,0.06);border-color:rgba(255,255,255,0.16);color:#fff;"><i class="fa-brands fa-linkedin-in"></i></a>
              <a href="https://youtube.com" target="_blank" rel="noopener" aria-label="YouTube" style="background:rgba(255,255,255,0.06);border-color:rgba(255,255,255,0.16);color:#fff;"><i class="fa-brands fa-youtube"></i></a>
            </div>
          </div>
          <div>
            <h4>Discover</h4>
            <ul class="footer-links">
              <li><a href="auctions.html">All Auctions</a></li>
              <li><a href="auctions.html?category=Fine+Art">Fine Art</a></li>
              <li><a href="auctions.html?category=Luxury+Watches">Luxury Watches</a></li>
              <li><a href="auctions.html?category=Rare+Jewelry">Rare Jewelry</a></li>
              <li><a href="auctions.html?category=Classic+Cars">Classic Cars</a></li>
            </ul>
          </div>
          <div>
            <h4>Client Services</h4>
            <ul class="footer-links">
              <li><a href="register-to-bid.html">Register to Bid</a></li>
              <li><a href="bidder-dashboard.html">Bidder Dashboard</a></li>
              <li><a href="seller-dashboard.html">Seller Dashboard</a></li>
              <li><a href="about.html">About Auction House</a></li>
              <li><a href="blog.html">Market Journal</a></li>
              <li><a href="contact.html">Contact Saleroom</a></li>
            </ul>
          </div>
          <div>
            <h4>Private Desk</h4>
            <ul class="footer-links">
              <li><i class="fa-solid fa-location-dot" style="color:var(--gold);margin-right:8px;"></i>42 Heritage Crescent, London & Mumbai</li>
              <li><i class="fa-solid fa-phone" style="color:var(--gold);margin-right:8px;"></i>+44 20 7946 0190</li>
              <li><i class="fa-solid fa-envelope" style="color:var(--gold);margin-right:8px;"></i>concierge@auctionhouse.com</li>
              <li><i class="fa-regular fa-clock" style="color:var(--gold);margin-right:8px;"></i>Mon – Sat · 09:30 – 19:00</li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© 2026 AUCTION HOUSE. All rights reserved.</span>
          <span>Data Alcott Systems · Task ID: <span class="footer-badge">WD-AUC-003</span> · Code: <span class="footer-badge">DAS-AUC-003</span></span>
        </div>
      </div>
    `;
  }

  // Build Auction Card HTML
  function renderAuctionCard(auction) {
    const user = Storage.getCurrentUser();
    const watchlist = Storage.getWatchlist(user ? user.id : null);
    const inWatchlist = watchlist.includes(auction.id);
    const rem = getRemainingParts(auction.endTime);
    const isEnded = auction.status === 'ended' || rem.ended;
    const imgSrc = (auction.images && auction.images[0]) || AuctionData.FALLBACK_IMAGE;

    return `
      <article class="auction-card" data-auction-id="${escapeHTML(auction.id)}">
        <div class="card-media">
          <a href="auction-details.html?id=${encodeURIComponent(auction.id)}">
            <img src="${escapeHTML(imgSrc)}" alt="${escapeHTML(auction.title)}" loading="lazy"
                 onerror="this.onerror=null;this.src=window.AuctionData.FALLBACK_IMAGE;" />
          </a>
          <div class="card-badges">
            ${auction.premium ? '<span class="badge badge-gold"><i class="fa-solid fa-gem"></i> Premium</span>' : ''}
            ${isEnded ? '<span class="badge badge-danger">Ended</span>' : rem.days === 0 && rem.hours < 12 ? '<span class="badge badge-navy">Ending Soon</span>' : ''}
          </div>
          <button type="button" class="watchlist-fab ${inWatchlist ? 'active' : ''}" data-watch-btn="${escapeHTML(auction.id)}"
                  aria-label="${inWatchlist ? 'Remove from watchlist' : 'Add to watchlist'}" title="${inWatchlist ? 'Saved in Watchlist' : 'Add to Watchlist'}">
            <i class="fa-${inWatchlist ? 'solid' : 'regular'} fa-heart"></i>
          </button>
          <div class="card-timer-overlay ${isEnded ? 'ended' : ''}" data-countdown="${auction.endTime}">
            <span><i class="fa-regular fa-clock"></i> ${isEnded ? 'Bidding Closed' : 'Closes in'}</span>
            <span class="tabular" data-timer-text>${isEnded ? 'Ended' : rem.text}</span>
          </div>
        </div>
        <div class="card-body">
          <div class="card-meta">
            <span>${escapeHTML(auction.category)}</span>
            <span>${escapeHTML(auction.lotNumber || 'LOT')}</span>
          </div>
          <h3 class="card-title">
            <a href="auction-details.html?id=${encodeURIComponent(auction.id)}">${escapeHTML(auction.title)}</a>
          </h3>
          <p class="card-desc">${escapeHTML(auction.description)}</p>
          <div class="card-pricing">
            <div>
              <span class="price-label">Starting</span>
              <span class="price-value muted tabular">${formatCurrency(auction.startingPrice)}</span>
            </div>
            <div style="text-align:right;">
              <span class="price-label">${isEnded ? 'Final Bid' : 'Current Bid'}</span>
              <span class="price-value tabular">${formatCurrency(auction.currentBid)}</span>
            </div>
          </div>
          <div class="card-footer-actions">
            <a href="auction-details.html?id=${encodeURIComponent(auction.id)}" class="btn ${isEnded ? 'btn-outline' : 'btn-primary'} btn-sm btn-block">
              <i class="fa-solid ${isEnded ? 'fa-eye' : 'fa-gavel'}"></i> ${isEnded ? 'View Result' : 'Place Bid'}
            </a>
          </div>
        </div>
      </article>
    `;
  }

  // Global Watchlist Click Delegation
  function initWatchlistDelegation() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-watch-btn]');
      if (!btn) return;
      e.preventDefault();
      const auctionId = btn.getAttribute('data-watch-btn');
      const user = Storage.getCurrentUser();
      const { added } = Storage.toggleWatchlist(auctionId, user ? user.id : null);
      document.querySelectorAll(`[data-watch-btn="${auctionId}"]`).forEach((el) => {
        el.classList.toggle('active', added);
        const icon = el.querySelector('i');
        if (icon) {
          icon.className = `fa-${added ? 'solid' : 'regular'} fa-heart`;
        }
        const label = el.querySelector('[data-watch-label]');
        if (label) {
          label.textContent = added ? 'Saved in Watchlist' : 'Add to Watchlist';
        }
      });
      showToast(
        added ? 'Added lot to your watchlist.' : 'Removed lot from your watchlist.',
        added ? 'success' : 'info'
      );
      if (typeof window.onWatchlistChanged === 'function') window.onWatchlistChanged();
    });
  }

  // Real-time Countdown Loop
  function startCountdowns() {
    function tick() {
      const nodes = document.querySelectorAll('[data-countdown]');
      nodes.forEach((el) => {
        const endTime = Number(el.getAttribute('data-countdown'));
        const rem = getRemainingParts(endTime);
        const textEl = el.querySelector('[data-timer-text]') || el;
        if (rem.ended) {
          el.classList.add('ended');
          textEl.textContent = 'Ended';
        } else {
          textEl.textContent = rem.text;
        }
      });
    }
    tick();
    setInterval(tick, 1000);
  }

  // Newsletter Form Handler
  function initNewsletterForms() {
    document.querySelectorAll('[data-newsletter-form]').forEach((form) => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = form.querySelector('input[type="email"]');
        const email = (input?.value || '').trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          showToast('Please enter a valid email address.', 'error');
          return;
        }
        const res = Storage.addNewsletterEmail(email);
        showToast(res.message, res.ok ? 'success' : 'warning');
        if (res.ok) form.reset();
      });
    });
  }

  // Home Page Initializer
  function initHomePage() {
    const featuredEl = document.getElementById('featuredAuctions');
    if (!featuredEl) return;

    const auctions = Storage.getAuctions();
    const featured = auctions.filter((a) => a.featured && a.status === 'active').slice(0, 6);
    featuredEl.innerHTML = featured.map(renderAuctionCard).join('');

    const endingEl = document.getElementById('endingSoonAuctions');
    if (endingEl) {
      const ending = auctions
        .filter((a) => a.status === 'active' && a.endTime > Date.now())
        .sort((a, b) => a.endTime - b.endTime)
        .slice(0, 4);
      endingEl.innerHTML = ending.map(renderAuctionCard).join('');
    }

    const catEl = document.getElementById('categoriesGrid');
    if (catEl) {
      catEl.innerHTML = AuctionData.CATEGORIES.map((c) => {
        const count = auctions.filter((a) => a.category === c.slug).length;
        return `
          <a href="auctions.html?category=${encodeURIComponent(c.slug)}" class="category-card">
            <img src="${escapeHTML(c.image)}" alt="${escapeHTML(c.name)}" loading="lazy"
                 onerror="this.onerror=null;this.src=window.AuctionData.FALLBACK_IMAGE;" />
            <div class="category-card-content">
              <h3>${escapeHTML(c.name)}</h3>
              <span>${count} Lots · ${escapeHTML(c.countLabel)}</span>
            </div>
          </a>`;
      }).join('');
    }

    const eventsEl = document.getElementById('upcomingEvents');
    if (eventsEl) {
      eventsEl.innerHTML = AuctionData.UPCOMING_EVENTS.map(
        (ev) => `
          <article class="event-card">
            <div class="event-date"><i class="fa-regular fa-calendar"></i> ${escapeHTML(ev.date)}</div>
            <h3>${escapeHTML(ev.title)}</h3>
            <p>${escapeHTML(ev.description)}</p>
            <div class="event-meta">
              <span><i class="fa-solid fa-location-dot" style="color:var(--gold);margin-right:6px;"></i>${escapeHTML(ev.location)}</span>
              <span>${escapeHTML(ev.lots)}</span>
            </div>
          </article>`
      ).join('');
    }

    const testEl = document.getElementById('testimonialsGrid');
    if (testEl) {
      testEl.innerHTML = AuctionData.TESTIMONIALS.map(
        (t) => `
          <article class="testimonial-card">
            <div class="stars" aria-label="5 out of 5 stars">
              <i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i>
            </div>
            <blockquote>“${escapeHTML(t.quote)}”</blockquote>
            <div class="testimonial-author">
              <span class="testimonial-avatar">${escapeHTML(t.initials)}</span>
              <div>
                <strong>${escapeHTML(t.name)}</strong>
                <span>${escapeHTML(t.role)}</span>
              </div>
            </div>
          </article>`
      ).join('');
    }
  }

  // About Page Team
  function initAboutPage() {
    const teamEl = document.getElementById('teamGrid');
    if (!teamEl) return;
    teamEl.innerHTML = AuctionData.TEAM_MEMBERS.map(
      (m) => `
        <article class="team-card">
          <img src="${escapeHTML(m.image)}" alt="${escapeHTML(m.name)}" loading="lazy"
               onerror="this.onerror=null;this.src=window.AuctionData.FALLBACK_IMAGE;" />
          <div class="team-card-body">
            <h3>${escapeHTML(m.name)}</h3>
            <span>${escapeHTML(m.role)}</span>
          </div>
        </article>`
    ).join('');
  }

  // Blog Page
  function initBlogPage() {
    const grid = document.getElementById('blogGrid');
    if (!grid) return;
    const featured = AuctionData.BLOG_ARTICLES.find((a) => a.featured);
    const featuredEl = document.getElementById('blogFeatured');
    if (featuredEl && featured) {
      featuredEl.innerHTML = `
        <img src="${escapeHTML(featured.image)}" alt="${escapeHTML(featured.title)}"
             onerror="this.onerror=null;this.src=window.AuctionData.FALLBACK_IMAGE;" />
        <div class="blog-featured-body">
          <span class="badge badge-gold" style="align-self:flex-start;">${escapeHTML(featured.category)}</span>
          <h2 style="font-size:clamp(1.6rem,2.6vw,2.2rem);">${escapeHTML(featured.title)}</h2>
          <p style="color:var(--text-muted);">${escapeHTML(featured.excerpt)}</p>
          <div class="blog-meta">
            <span><i class="fa-regular fa-user"></i> ${escapeHTML(featured.author)}</span>
            <span><i class="fa-regular fa-calendar"></i> ${escapeHTML(featured.date)}</span>
            <span><i class="fa-regular fa-clock"></i> ${escapeHTML(featured.readTime)}</span>
          </div>
          <button type="button" class="btn btn-primary" style="align-self:flex-start;" data-read-article="${featured.id}">
            Read Full Story <i class="fa-solid fa-arrow-right"></i>
          </button>
        </div>
      `;
    }

    grid.innerHTML = AuctionData.BLOG_ARTICLES.filter((a) => !a.featured)
      .map(
        (a) => `
          <article class="blog-card">
            <img src="${escapeHTML(a.image)}" alt="${escapeHTML(a.title)}" loading="lazy"
                 onerror="this.onerror=null;this.src=window.AuctionData.FALLBACK_IMAGE;" />
            <div class="blog-card-body">
              <div class="blog-meta">
                <span class="badge badge-info">${escapeHTML(a.category)}</span>
                <span>${escapeHTML(a.readTime)}</span>
              </div>
              <h3>${escapeHTML(a.title)}</h3>
              <p>${escapeHTML(a.excerpt)}</p>
              <div style="display:flex;align-items:center;justify-content:space-between;margin-top:auto;">
                <small style="color:var(--text-muted);">${escapeHTML(a.date)}</small>
                <button type="button" class="btn btn-outline btn-sm" data-read-article="${a.id}">Read</button>
              </div>
            </div>
          </article>`
      )
      .join('');

    const modal = document.getElementById('articleModal');
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-read-article]');
      if (!btn || !modal) return;
      const art = AuctionData.BLOG_ARTICLES.find((x) => x.id === btn.getAttribute('data-read-article'));
      if (!art) return;
      document.getElementById('articleModalTitle').textContent = art.title;
      document.getElementById('articleModalMeta').textContent = `${art.category} · By ${art.author} · ${art.date} · ${art.readTime}`;
      document.getElementById('articleModalImg').src = art.image;
      document.getElementById('articleModalBody').textContent = art.content;
      modal.classList.add('open');
    });

    modal?.querySelectorAll('[data-close-modal]').forEach((b) =>
      b.addEventListener('click', () => modal.classList.remove('open'))
    );
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) modal.classList.remove('open');
    });
  }

  // Contact Form
  function initContactPage() {
    const form = document.getElementById('contactForm');
    if (!form) return;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const subject = form.subject.value.trim();
      const message = form.message.value.trim();

      if (name.length < 2) return showToast('Please enter your full name.', 'error');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return showToast('Please enter a valid email.', 'error');
      if (message.length < 12) return showToast('Message must be at least 12 characters.', 'error');

      Storage.addContactMessage({ name, email, subject: subject || 'General Inquiry', message });
      showToast('Your inquiry has been dispatched to our concierge team.', 'success', 'Message Sent');
      form.reset();
    });
  }

  // Register to Bid Form
  function initRegisterToBidPage() {
    const form = document.getElementById('bidderRegForm');
    if (!form) return;
    const user = Storage.getCurrentUser();
    if (user) {
      form.fullName.value = user.name || '';
      form.email.value = user.email || '';
      form.phone.value = user.phone || '';
      form.city.value = user.city || '';
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fullName = form.fullName.value.trim();
      const email = form.email.value.trim();
      const phone = form.phone.value.trim();
      const city = form.city.value.trim();
      const idType = form.idType.value;
      const limit = form.biddingLimit.value;
      const terms = form.terms.checked;

      if (fullName.length < 3) return showToast('Enter your full legal name.', 'error');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return showToast('Enter a valid email address.', 'error');
      if (phone.length < 7) return showToast('Enter a valid phone number.', 'error');
      if (!terms) return showToast('Please accept the Bidder Terms & Conditions.', 'error');

      const record = Storage.addBidderRegistration({ fullName, email, phone, city, idType, biddingLimit: limit });
      if (user) {
        const users = Storage.getUsers();
        const found = users.find((u) => u.id === user.id);
        if (found) {
          found.verified = true;
          found.phone = phone;
          found.city = city;
          Storage.saveUsers(users);
          Storage.setCurrentUser(found);
        }
        Storage.addNotification(
          user.id,
          'Bidder Verification Approved',
          `Registration ${record.id} is verified. You may now bid up to ${limit}.`,
          'success'
        );
      }

      const statusBox = document.getElementById('verificationStatus');
      if (statusBox) {
        statusBox.style.display = 'block';
        statusBox.innerHTML = `
          <div style="display:flex;align-items:center;gap:14px;">
            <i class="fa-solid fa-circle-check" style="font-size:2rem;color:var(--success);"></i>
            <div>
              <h3 style="margin-bottom:4px;">Bidder Verification Approved (Simulated)</h3>
              <p style="font-size:0.9rem;color:var(--text-secondary);">
                Paddle Reference: <strong>${escapeHTML(record.id)}</strong> · Status: <span class="badge badge-success">Verified</span> · Limit: <strong>${escapeHTML(limit)}</strong>
              </p>
            </div>
          </div>
          <div style="margin-top:16px;display:flex;gap:10px;flex-wrap:wrap;">
            <a href="auctions.html" class="btn btn-primary btn-sm">Start Bidding</a>
            <a href="bidder-dashboard.html" class="btn btn-outline btn-sm">Open Dashboard</a>
          </div>
        `;
      }
      showToast(`Bidder registration ${record.id} verified!`, 'success', 'Ready to Bid');
      renderHeader();
    });
  }

  // Expose public utilities
  window.AH = {
    escapeHTML,
    formatCurrency,
    formatDateTime,
    formatTimeAgo,
    getInitials,
    getRemainingParts,
    showToast,
    renderHeader,
    renderFooter,
    renderAuctionCard
  };

  document.addEventListener('DOMContentLoaded', () => {
    renderHeader();
    renderFooter();
    initTheme();
    initWatchlistDelegation();
    initNewsletterForms();
    initHomePage();
    initAboutPage();
    initBlogPage();
    initContactPage();
    initRegisterToBidPage();
    startCountdowns();
  });
})(window);
