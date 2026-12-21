/* ==========================================================================
   AUCTION HOUSE — Bidder & Seller Dashboards Controller
   ========================================================================== */

(function () {
  function bindDashTabs(root) {
    root.querySelectorAll('[data-dash-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.getAttribute('data-dash-tab');
        root.querySelectorAll('[data-dash-tab]').forEach((b) => b.classList.remove('active'));
        root.querySelectorAll('.dash-panel').forEach((p) => p.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(`panel-${tab}`)?.classList.add('active');
      });
    });
  }

  /* ------------------------------------------------------------------------
     BIDDER DASHBOARD
     ------------------------------------------------------------------------ */
  function initBidderDashboard() {
    const root = document.getElementById('bidderDashboard');
    if (!root) return;

    const user = Storage.getCurrentUser();
    if (!user) {
      root.innerHTML = `
        <div class="empty-state" style="margin:40px 0;">
          <i class="fa-solid fa-user-lock"></i>
          <h3>Sign In to Access Your Bidder Dashboard</h3>
          <p>Track your active bids, won auctions, watchlist, and payment receipts in one private suite.</p>
          <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">
            <a href="login.html?redirect=bidder-dashboard.html" class="btn btn-primary">Sign In</a>
            <a href="register.html" class="btn btn-outline">Create Bidder Account</a>
          </div>
        </div>`;
      return;
    }

    function render() {
      const latestUser = Storage.getCurrentUser();
      const auctions = Storage.getAuctions();
      const myBids = Storage.getBidsByUser(latestUser.id);
      const watchlistIds = Storage.getWatchlist(latestUser.id);
      const payments = Storage.getPayments(latestUser.id);

      // Unique auction IDs bid on
      const bidAuctionIds = [...new Set(myBids.map((b) => b.auctionId))];
      const activeBidAuctions = [];
      const wonAuctions = [];

      bidAuctionIds.forEach((aid) => {
        const auc = auctions.find((a) => a.id === aid);
        if (!auc) return;
        const top = Storage.getBidsByAuction(aid)[0];
        const isEnded = auc.status === 'ended' || auc.endTime <= Date.now();
        if (isEnded) {
          if (top && top.userId === latestUser.id) wonAuctions.push({ auc, top });
        } else {
          const myTop = myBids.find((b) => b.auctionId === aid);
          activeBidAuctions.push({ auc, myTop, leading: top && top.userId === latestUser.id });
        }
      });

      const watchlistAuctions = watchlistIds
        .map((id) => auctions.find((a) => a.id === id))
        .filter(Boolean);

      // Sidebar & Header
      document.getElementById('bidderAvatar').textContent = AH.getInitials(latestUser.name);
      document.getElementById('bidderName').textContent = latestUser.name;
      document.getElementById('bidderEmail').textContent = latestUser.email;
      document.getElementById('bidderWelcomeTitle').textContent = `Welcome back, ${latestUser.name.split(' ')[0]}`;
      document.getElementById('statTotalBids').textContent = myBids.length;
      document.getElementById('statActiveBids').textContent = activeBidAuctions.length;
      document.getElementById('statWon').textContent = wonAuctions.length;
      document.getElementById('statWatchlist').textContent = watchlistAuctions.length;

      document.getElementById('navCountActive').textContent = activeBidAuctions.length;
      document.getElementById('navCountWon').textContent = wonAuctions.length;
      document.getElementById('navCountWatch').textContent = watchlistAuctions.length;

      // Active Bids
      const activeWrap = document.getElementById('activeBidsTable');
      activeWrap.innerHTML = activeBidAuctions.length
        ? `<div class="table-wrap"><table class="data-table">
            <thead><tr><th>Lot</th><th>My Highest Bid</th><th>Current Bid</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              ${activeBidAuctions
                .map(
                  ({ auc, myTop, leading }) => `
                <tr>
                  <td>
                    <div style="display:flex;align-items:center;gap:12px;">
                      <img src="${AH.escapeHTML(auc.images[0])}" class="table-thumb" alt="" onerror="this.onerror=null;this.src=window.AuctionData.FALLBACK_IMAGE;" />
                      <div><strong>${AH.escapeHTML(auc.title)}</strong><br><small style="color:var(--text-muted);">${AH.escapeHTML(auc.lotNumber)}</small></div>
                    </div>
                  </td>
                  <td class="tabular"><strong>${AH.formatCurrency(myTop.amount)}</strong></td>
                  <td class="tabular">${AH.formatCurrency(auc.currentBid)}</td>
                  <td>${leading ? '<span class="badge badge-success">Leading</span>' : '<span class="badge badge-warning">Outbid</span>'}</td>
                  <td><a href="auction-details.html?id=${encodeURIComponent(auc.id)}" class="btn btn-outline btn-sm">View Lot</a></td>
                </tr>`
                )
                .join('')}
            </tbody>
          </table></div>`
        : '<div class="empty-state"><i class="fa-solid fa-gavel"></i><h3>No Active Bids</h3><p>Explore live lots to place your first bid.</p><a href="auctions.html" class="btn btn-primary btn-sm">Browse Auctions</a></div>';

      // Won Auctions
      const wonWrap = document.getElementById('wonAuctionsTable');
      wonWrap.innerHTML = wonAuctions.length
        ? `<div class="table-wrap"><table class="data-table">
            <thead><tr><th>Lot</th><th>Winning Bid</th><th>Buyer Premium (10%)</th><th>Status</th></tr></thead>
            <tbody>
              ${wonAuctions
                .map(
                  ({ auc, top }) => `
                <tr>
                  <td><strong>${AH.escapeHTML(auc.title)}</strong><br><small style="color:var(--text-muted);">${AH.escapeHTML(auc.lotNumber)}</small></td>
                  <td class="tabular"><strong>${AH.formatCurrency(top.amount)}</strong></td>
                  <td class="tabular">${AH.formatCurrency(Math.round(top.amount * 0.1))}</td>
                  <td><span class="badge badge-success">Won</span></td>
                </tr>`
                )
                .join('')}
            </tbody>
          </table></div>`
        : '<div class="empty-state"><i class="fa-solid fa-trophy"></i><h3>No Won Auctions Yet</h3><p>When you win a lot, it will appear here with settlement details.</p></div>';

      // Watchlist Grid
      const watchWrap = document.getElementById('watchlistGrid');
      watchWrap.innerHTML = watchlistAuctions.length
        ? `<div class="auction-grid" style="grid-template-columns:repeat(auto-fill,minmax(260px,1fr));">${watchlistAuctions.map(AH.renderAuctionCard).join('')}</div>`
        : '<div class="empty-state"><i class="fa-regular fa-heart"></i><h3>Your Watchlist is Empty</h3><p>Save lots you admire to monitor their countdowns and price movements.</p><a href="auctions.html" class="btn btn-primary btn-sm">Explore Lots</a></div>';

      // Bid History
      const histWrap = document.getElementById('bidHistoryTable');
      histWrap.innerHTML = myBids.length
        ? `<div class="table-wrap"><table class="data-table">
            <thead><tr><th>Lot</th><th>Amount</th><th>Timestamp</th><th>Result</th></tr></thead>
            <tbody>
              ${myBids
                .map((b) => {
                  const auc = auctions.find((a) => a.id === b.auctionId);
                  const top = Storage.getBidsByAuction(b.auctionId)[0];
                  const isTop = top && top.id === b.id;
                  return `
                    <tr>
                      <td>${auc ? `<a href="auction-details.html?id=${encodeURIComponent(auc.id)}"><strong>${AH.escapeHTML(auc.title)}</strong></a>` : AH.escapeHTML(b.auctionId)}</td>
                      <td class="tabular"><strong>${AH.formatCurrency(b.amount)}</strong></td>
                      <td>${AH.formatDateTime(b.timestamp)}</td>
                      <td>${isTop ? '<span class="badge badge-gold">Highest Bid</span>' : '<span class="badge badge-info">Superseded</span>'}</td>
                    </tr>`;
                })
                .join('')}
            </tbody>
          </table></div>`
        : '<p style="color:var(--text-muted);">No bidding activity recorded yet.</p>';

      // Payment History (simulated)
      const payWrap = document.getElementById('paymentHistoryTable');
      payWrap.innerHTML = payments.length
        ? `<div class="table-wrap"><table class="data-table">
            <thead><tr><th>Reference</th><th>Description</th><th>Method</th><th>Total</th><th>Date</th><th>Status</th></tr></thead>
            <tbody>
              ${payments
                .map(
                  (p) => `
                <tr>
                  <td><strong>${AH.escapeHTML(p.id)}</strong></td>
                  <td>${AH.escapeHTML(p.itemTitle)}</td>
                  <td>${AH.escapeHTML(p.method)}</td>
                  <td class="tabular"><strong>${AH.formatCurrency(p.total)}</strong></td>
                  <td>${AH.escapeHTML(p.date)}</td>
                  <td><span class="badge badge-success">${AH.escapeHTML(p.status)}</span></td>
                </tr>`
                )
                .join('')}
            </tbody>
          </table></div>`
        : '<p style="color:var(--text-muted);">No simulated payment records yet.</p>';

      // Profile Form Prefill
      const pf = document.getElementById('profileForm');
      if (pf) {
        pf.name.value = latestUser.name || '';
        pf.email.value = latestUser.email || '';
        pf.phone.value = latestUser.phone || '';
        pf.city.value = latestUser.city || '';
      }
    }

    // Profile save
    document.getElementById('profileForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const pf = e.target;
      const users = Storage.getUsers();
      const found = users.find((u) => u.id === user.id);
      if (found) {
        found.name = pf.name.value.trim() || found.name;
        found.phone = pf.phone.value.trim();
        found.city = pf.city.value.trim();
        Storage.saveUsers(users);
        Storage.setCurrentUser(found);
        AH.showToast('Profile details updated.', 'success');
        AH.renderHeader();
        render();
      }
    });

    window.onWatchlistChanged = render;
    bindDashTabs(root);
    render();
  }

  /* ------------------------------------------------------------------------
     SELLER DASHBOARD
     ------------------------------------------------------------------------ */
  function initSellerDashboard() {
    const root = document.getElementById('sellerDashboard');
    if (!root) return;

    const user = Storage.getCurrentUser();
    if (!user) {
      root.innerHTML = `
        <div class="empty-state" style="margin:40px 0;">
          <i class="fa-solid fa-store"></i>
          <h3>Sign In to Access the Seller Dashboard</h3>
          <p>List curated items, upload photography, set reserves, and monitor live bids in real time.</p>
          <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">
            <a href="login.html?redirect=seller-dashboard.html" class="btn btn-primary">Sign In as Seller</a>
            <a href="register.html" class="btn btn-outline">Create Seller Account</a>
          </div>
        </div>`;
      return;
    }

    let editingId = null;
    let selectedImageUrl = AuctionData.IMAGE_PRESETS[0];

    // Render Image Presets
    const presetContainer = document.getElementById('imagePresets');
    const previewImg = document.getElementById('listingImagePreview');
    const urlInput = document.getElementById('listingImageUrl');

    if (presetContainer) {
      presetContainer.innerHTML = AuctionData.IMAGE_PRESETS.map(
        (url, idx) => `
          <button type="button" class="image-preset ${idx === 0 ? 'selected' : ''}" data-preset-url="${url}">
            <img src="${url}" alt="Preset ${idx + 1}" />
          </button>`
      ).join('');

      presetContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-preset-url]');
        if (!btn) return;
        selectedImageUrl = btn.getAttribute('data-preset-url');
        if (urlInput) urlInput.value = selectedImageUrl;
        if (previewImg) previewImg.src = selectedImageUrl;
        presetContainer.querySelectorAll('.image-preset').forEach((p) => p.classList.remove('selected'));
        btn.classList.add('selected');
      });
    }

    urlInput?.addEventListener('input', () => {
      if (urlInput.value.trim()) {
        selectedImageUrl = urlInput.value.trim();
        if (previewImg) previewImg.src = selectedImageUrl;
      }
    });

    // Optional local file upload -> DataURL
    document.getElementById('listingImageFile')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        selectedImageUrl = ev.target.result;
        if (previewImg) previewImg.src = selectedImageUrl;
        if (urlInput) urlInput.value = '';
        AH.showToast('Image loaded and ready for listing.', 'success');
      };
      reader.readAsDataURL(file);
    });

    // Default end date (+7 days)
    const endInput = document.getElementById('listingEndDate');
    function setDefaultEndDate() {
      if (!endInput) return;
      const d = new Date(Date.now() + 7 * 24 * 3600000);
      endInput.value = d.toISOString().slice(0, 16);
    }
    setDefaultEndDate();

    function render() {
      const allAuctions = Storage.getAuctions();
      const myListings = allAuctions.filter((a) => a.sellerId === user.id || user.role === 'admin');
      const activeListings = myListings.filter((a) => a.status === 'active' && a.endTime > Date.now());
      const soldListings = myListings.filter((a) => a.status === 'ended' || a.endTime <= Date.now());
      const totalBidsValue = myListings.reduce((sum, a) => sum + Number(a.currentBid || 0), 0);

      document.getElementById('sellerAvatar').textContent = AH.getInitials(user.name);
      document.getElementById('sellerName').textContent = user.name;
      document.getElementById('sellerCompany').textContent = user.company || user.email;
      document.getElementById('sellerWelcomeTitle').textContent = `Seller Suite — ${user.name.split(' ')[0]}`;

      document.getElementById('statTotalListings').textContent = myListings.length;
      document.getElementById('statActiveListings').textContent = activeListings.length;
      document.getElementById('statSoldListings').textContent = soldListings.length;
      document.getElementById('statGrossValue').textContent = AH.formatCurrency(totalBidsValue);

      function buildTable(list, emptyMsg) {
        if (!list.length) {
          return `<div class="empty-state"><i class="fa-solid fa-box-open"></i><h3>${emptyMsg}</h3><p>Use the “Add New Listing” tab to publish a curated auction lot.</p></div>`;
        }
        return `<div class="table-wrap"><table class="data-table">
          <thead><tr><th>Lot</th><th>Category</th><th>Current Bid</th><th>Ends</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${list
              .map((a) => {
                const ended = a.status === 'ended' || a.endTime <= Date.now();
                const bidCount = Storage.getBidsByAuction(a.id).length;
                return `
                  <tr>
                    <td>
                      <div style="display:flex;align-items:center;gap:12px;">
                        <img src="${AH.escapeHTML(a.images[0])}" class="table-thumb" alt="" onerror="this.onerror=null;this.src=window.AuctionData.FALLBACK_IMAGE;" />
                        <div><strong>${AH.escapeHTML(a.title)}</strong><br><small style="color:var(--text-muted);">${AH.escapeHTML(a.lotNumber)} · ${bidCount} bids</small></div>
                      </div>
                    </td>
                    <td>${AH.escapeHTML(a.category)}</td>
                    <td class="tabular"><strong>${AH.formatCurrency(a.currentBid)}</strong><br><small style="color:var(--text-muted);">Start ${AH.formatCurrency(a.startingPrice)}</small></td>
                    <td>${AH.formatDateTime(a.endTime)}</td>
                    <td>${ended ? '<span class="badge badge-danger">Sold / Ended</span>' : '<span class="badge badge-success">Active</span>'}</td>
                    <td>
                      <div style="display:flex;gap:6px;">
                        <a href="auction-details.html?id=${encodeURIComponent(a.id)}" class="btn btn-outline btn-sm" title="View"><i class="fa-regular fa-eye"></i></a>
                        <button type="button" class="btn btn-outline btn-sm" data-edit-lot="${a.id}" title="Edit"><i class="fa-solid fa-pen"></i></button>
                        <button type="button" class="btn btn-danger btn-sm" data-delete-lot="${a.id}" title="Delete"><i class="fa-solid fa-trash"></i></button>
                      </div>
                    </td>
                  </tr>`;
              })
              .join('')}
          </tbody>
        </table></div>`;
      }

      document.getElementById('sellerActiveTable').innerHTML = buildTable(activeListings, 'No Active Listings');
      document.getElementById('sellerSoldTable').innerHTML = buildTable(soldListings, 'No Sold / Ended Listings');
    }

    // Create / Update Listing Form
    const form = document.getElementById('listingForm');
    const formHeading = document.getElementById('listingFormHeading');
    const cancelEditBtn = document.getElementById('cancelEditBtn');

    function resetListingForm() {
      editingId = null;
      form.reset();
      formHeading.textContent = 'Add New Auction Item';
      cancelEditBtn.style.display = 'none';
      selectedImageUrl = AuctionData.IMAGE_PRESETS[0];
      if (previewImg) previewImg.src = selectedImageUrl;
      setDefaultEndDate();
    }

    cancelEditBtn?.addEventListener('click', resetListingForm);

    form?.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = form.title.value.trim();
      const category = form.category.value;
      const startingPrice = Number(form.startingPrice.value);
      const minIncrement = Number(form.minIncrement.value) || 200;
      const endVal = form.endDate.value;
      const description = form.description.value.trim();
      const premium = form.premium.checked;
      const location = form.location.value.trim() || 'Online Saleroom';

      if (title.length < 4) return AH.showToast('Please enter a descriptive lot title.', 'error');
      if (!startingPrice || startingPrice < 10) return AH.showToast('Starting price must be at least $10.', 'error');
      const endTime = new Date(endVal).getTime();
      if (!endTime || Number.isNaN(endTime)) return AH.showToast('Please select a valid auction end date.', 'error');
      if (description.length < 15) return AH.showToast('Description must be at least 15 characters.', 'error');

      const auctions = Storage.getAuctions();

      if (editingId) {
        const idx = auctions.findIndex((a) => a.id === editingId);
        if (idx !== -1) {
          auctions[idx] = {
            ...auctions[idx],
            title,
            category,
            startingPrice,
            minIncrement,
            endTime,
            description,
            premium,
            location,
            status: endTime > Date.now() ? 'active' : 'ended',
            images: [selectedImageUrl, ...(auctions[idx].images || []).slice(1)]
          };
          Storage.saveAuctions(auctions);
          AH.showToast('Auction listing updated successfully.', 'success');
        }
      } else {
        const nextNum = 200 + auctions.length;
        const newLot = {
          id: 'auc-' + Date.now(),
          lotNumber: `LOT ${nextNum}`,
          title,
          category,
          description,
          startingPrice,
          currentBid: startingPrice,
          minIncrement,
          featured: true,
          premium,
          status: endTime > Date.now() ? 'active' : 'ended',
          sellerId: user.id,
          sellerName: user.name,
          sellerCompany: user.company || 'Verified Consignor',
          sellerRating: '4.9 / 5.0',
          location,
          condition: 'Specialist Reviewed',
          provenance: 'Consignor Direct',
          dimensions: 'Provided upon request',
          endTime,
          images: [selectedImageUrl]
        };
        auctions.unshift(newLot);
        Storage.saveAuctions(auctions);
        AH.showToast(`Published ${newLot.lotNumber}: ${title}`, 'success', 'Lot Listed');
      }

      resetListingForm();
      render();
      root.querySelector('[data-dash-tab="active"]')?.click();
    });

    // Edit / Delete delegation
    root.addEventListener('click', (e) => {
      const editBtn = e.target.closest('[data-edit-lot]');
      if (editBtn) {
        const lot = Storage.getAuctionById(editBtn.getAttribute('data-edit-lot'));
        if (!lot) return;
        editingId = lot.id;
        formHeading.textContent = `Edit ${lot.lotNumber}`;
        cancelEditBtn.style.display = 'inline-flex';
        form.title.value = lot.title;
        form.category.value = lot.category;
        form.startingPrice.value = lot.startingPrice;
        form.minIncrement.value = lot.minIncrement;
        form.endDate.value = new Date(lot.endTime).toISOString().slice(0, 16);
        form.description.value = lot.description;
        form.location.value = lot.location || '';
        form.premium.checked = !!lot.premium;
        selectedImageUrl = lot.images[0] || AuctionData.IMAGE_PRESETS[0];
        if (previewImg) previewImg.src = selectedImageUrl;
        if (urlInput) urlInput.value = selectedImageUrl.startsWith('http') ? selectedImageUrl : '';
        root.querySelector('[data-dash-tab="add"]')?.click();
      }

      const delBtn = e.target.closest('[data-delete-lot]');
      if (delBtn) {
        const lotId = delBtn.getAttribute('data-delete-lot');
        const lot = Storage.getAuctionById(lotId);
        if (!lot) return;
        if (!window.confirm(`Delete "${lot.title}" permanently?`)) return;
        const remaining = Storage.getAuctions().filter((a) => a.id !== lotId);
        Storage.saveAuctions(remaining);
        AH.showToast('Listing removed from catalogue.', 'info');
        render();
      }
    });

    bindDashTabs(root);
    render();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initBidderDashboard();
    initSellerDashboard();
  });
})();
