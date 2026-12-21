/* ==========================================================================
   AUCTION HOUSE — LocalStorage Persistence Layer
   Manages Auctions, Users, Bids, Watchlists, Notifications, Theme & Session
   ========================================================================== */

(function (window) {
  const KEYS = {
    AUCTIONS: 'ah_auctions_v1',
    USERS: 'ah_users_v1',
    BIDS: 'ah_bids_v1',
    WATCHLISTS: 'ah_watchlists_v1',
    NOTIFICATIONS: 'ah_notifications_v1',
    PAYMENTS: 'ah_payments_v1',
    SESSION: 'ah_current_user_v1',
    THEME: 'ah_theme_v1',
    NEWSLETTER: 'ah_newsletter_v1',
    CONTACTS: 'ah_contacts_v1',
    BIDDER_REGS: 'ah_bidder_regs_v1'
  };

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (err) {
      console.warn('Storage read error for', key, err);
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      console.warn('Storage write error for', key, err);
      return false;
    }
  }

  function clone(data) {
    return JSON.parse(JSON.stringify(data));
  }

  // Initialize LocalStorage with seed data on first visit
  function init() {
    const D = window.AuctionData;
    if (!localStorage.getItem(KEYS.AUCTIONS)) writeJSON(KEYS.AUCTIONS, clone(D.INITIAL_AUCTIONS));
    if (!localStorage.getItem(KEYS.USERS)) writeJSON(KEYS.USERS, clone(D.INITIAL_USERS));
    if (!localStorage.getItem(KEYS.BIDS)) writeJSON(KEYS.BIDS, clone(D.INITIAL_BIDS));
    if (!localStorage.getItem(KEYS.WATCHLISTS)) writeJSON(KEYS.WATCHLISTS, clone(D.INITIAL_WATCHLISTS));
    if (!localStorage.getItem(KEYS.NOTIFICATIONS)) writeJSON(KEYS.NOTIFICATIONS, clone(D.INITIAL_NOTIFICATIONS));
    if (!localStorage.getItem(KEYS.PAYMENTS)) writeJSON(KEYS.PAYMENTS, clone(D.INITIAL_PAYMENTS));
    if (!localStorage.getItem(KEYS.NEWSLETTER)) writeJSON(KEYS.NEWSLETTER, []);
    if (!localStorage.getItem(KEYS.CONTACTS)) writeJSON(KEYS.CONTACTS, []);
    if (!localStorage.getItem(KEYS.BIDDER_REGS)) writeJSON(KEYS.BIDDER_REGS, []);
  }

  // Auctions
  function getAuctions() {
    const auctions = readJSON(KEYS.AUCTIONS, []);
    let changed = false;
    const now = Date.now();
    auctions.forEach((a) => {
      if (a.status === 'active' && a.endTime <= now) {
        a.status = 'ended';
        changed = true;
      }
    });
    if (changed) writeJSON(KEYS.AUCTIONS, auctions);
    return auctions;
  }

  function saveAuctions(list) {
    return writeJSON(KEYS.AUCTIONS, list);
  }

  function getAuctionById(id) {
    return getAuctions().find((a) => a.id === id) || null;
  }

  // Users
  function getUsers() {
    return readJSON(KEYS.USERS, []);
  }

  function saveUsers(list) {
    return writeJSON(KEYS.USERS, list);
  }

  function getUserById(id) {
    return getUsers().find((u) => u.id === id) || null;
  }

  function getCurrentUser() {
    const session = readJSON(KEYS.SESSION, null);
    if (!session || !session.id) return null;
    return getUserById(session.id) || session;
  }

  function setCurrentUser(user) {
    if (!user) {
      localStorage.removeItem(KEYS.SESSION);
      return;
    }
    const { password, ...safeUser } = user;
    writeJSON(KEYS.SESSION, safeUser);
  }

  // Bids
  function getBids() {
    return readJSON(KEYS.BIDS, []);
  }

  function saveBids(list) {
    return writeJSON(KEYS.BIDS, list);
  }

  function getBidsByAuction(auctionId) {
    return getBids()
      .filter((b) => b.auctionId === auctionId)
      .sort((a, b) => b.amount - a.amount || b.timestamp - a.timestamp);
  }

  function getBidsByUser(userId) {
    return getBids()
      .filter((b) => b.userId === userId)
      .sort((a, b) => b.timestamp - a.timestamp);
  }

  // Watchlists
  function getAllWatchlists() {
    return readJSON(KEYS.WATCHLISTS, {});
  }

  function getWatchlist(userId) {
    const key = userId || '__guest__';
    const all = getAllWatchlists();
    return Array.isArray(all[key]) ? all[key] : [];
  }

  function toggleWatchlist(auctionId, userId) {
    const key = userId || '__guest__';
    const all = getAllWatchlists();
    const list = Array.isArray(all[key]) ? all[key] : [];
    const idx = list.indexOf(auctionId);
    let added = false;
    if (idx === -1) {
      list.push(auctionId);
      added = true;
    } else {
      list.splice(idx, 1);
      added = false;
    }
    all[key] = list;
    writeJSON(KEYS.WATCHLISTS, all);
    return { added, list };
  }

  // Notifications
  function getAllNotifications() {
    return readJSON(KEYS.NOTIFICATIONS, {});
  }

  function getNotifications(userId) {
    if (!userId) return [];
    const all = getAllNotifications();
    return Array.isArray(all[userId]) ? all[userId] : [];
  }

  function addNotification(userId, title, message, type = 'info') {
    if (!userId) return;
    const all = getAllNotifications();
    const list = Array.isArray(all[userId]) ? all[userId] : [];
    list.unshift({
      id: 'ntf-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      title,
      message,
      type,
      read: false,
      timestamp: Date.now()
    });
    all[userId] = list.slice(0, 30);
    writeJSON(KEYS.NOTIFICATIONS, all);
  }

  function markNotificationsRead(userId) {
    if (!userId) return;
    const all = getAllNotifications();
    const list = Array.isArray(all[userId]) ? all[userId] : [];
    list.forEach((n) => (n.read = true));
    all[userId] = list;
    writeJSON(KEYS.NOTIFICATIONS, all);
  }

  // Payments
  function getPayments(userId) {
    const list = readJSON(KEYS.PAYMENTS, []);
    if (!userId) return list;
    return list.filter((p) => p.userId === userId);
  }

  function addPayment(payment) {
    const list = readJSON(KEYS.PAYMENTS, []);
    list.unshift(payment);
    writeJSON(KEYS.PAYMENTS, list);
  }

  // Newsletter, Contact, Bidder Registrations
  function addNewsletterEmail(email) {
    const list = readJSON(KEYS.NEWSLETTER, []);
    if (list.some((e) => e.email.toLowerCase() === email.toLowerCase())) {
      return { ok: false, message: 'This email is already subscribed to our dispatches.' };
    }
    list.unshift({ email, subscribedAt: Date.now() });
    writeJSON(KEYS.NEWSLETTER, list);
    return { ok: true, message: 'Thank you for subscribing to Auction House dispatches.' };
  }

  function addContactMessage(entry) {
    const list = readJSON(KEYS.CONTACTS, []);
    list.unshift({ ...entry, id: 'msg-' + Date.now(), createdAt: Date.now() });
    writeJSON(KEYS.CONTACTS, list);
  }

  function addBidderRegistration(entry) {
    const list = readJSON(KEYS.BIDDER_REGS, []);
    list.unshift({ ...entry, id: 'REG-' + Math.floor(100000 + Math.random() * 900000), status: 'Verified', createdAt: Date.now() });
    writeJSON(KEYS.BIDDER_REGS, list);
    return list[0];
  }

  // Theme
  function getTheme() {
    return localStorage.getItem(KEYS.THEME) || 'light';
  }

  function setTheme(theme) {
    localStorage.setItem(KEYS.THEME, theme);
  }

  init();

  window.Storage = {
    KEYS,
    init,
    getAuctions,
    saveAuctions,
    getAuctionById,
    getUsers,
    saveUsers,
    getUserById,
    getCurrentUser,
    setCurrentUser,
    getBids,
    saveBids,
    getBidsByAuction,
    getBidsByUser,
    getWatchlist,
    toggleWatchlist,
    getNotifications,
    addNotification,
    markNotificationsRead,
    getPayments,
    addPayment,
    addNewsletterEmail,
    addContactMessage,
    addBidderRegistration,
    getTheme,
    setTheme
  };
})(window);
