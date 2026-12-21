/* ==========================================================================
   AUCTION HOUSE — Auction Details & Live Bidding Engine
   ========================================================================== */

(function () {
  function initDetailsPage() {
    const container = document.getElementById('auctionDetailsRoot');
    if (!container) return;

    const params = new URLSearchParams(window.location.search);
    const id = params.get('id') || 'auc-101';
    let auction = Storage.getAuctionById(id);

    if (!auction) {
      container.innerHTML = `
        <div class="empty-state">
          <i class="fa-solid fa-gavel"></i>
          <h3>Auction Lot Not Found</h3>
          <p>This listing may have been removed or moved to our archives.</p>
          <a href="auctions.html" class="btn btn-primary">Browse Active Auctions</a>
        </div>`;
      return;
    }

    document.title = `${auction.title} — AUCTION HOUSE`;
    const crumb = document.getElementById('breadcrumbTitle');
    if (crumb) crumb.textContent = auction.lotNumber || auction.title;

    let timerInterval = null;

    function render() {
      auction = Storage.getAuctionById(id);
      const user = Storage.getCurrentUser();
      const bids = Storage.getBidsByAuction(auction.id);
      const watchlist = Storage.getWatchlist(user ? user.id : null);
      const inWatchlist = watchlist.includes(auction.id);
      const rem = AH.getRemainingParts(auction.endTime);
      const isEnded = auction.status === 'ended' || rem.ended;
      const minNextBid = auction.currentBid + (auction.minIncrement || 100);
      const highestBid = bids[0] || null;
      const images = auction.images && auction.images.length ? auction.images : [AuctionData.FALLBACK_IMAGE];

      container.innerHTML = `
        <div class="details-layout">
          <div>
            <div class="gallery-main">
              <img id="mainGalleryImg" src="${AH.escapeHTML(images[0])}" alt="${AH.escapeHTML(auction.title)}"
                   onerror="this.onerror=null;this.src=window.AuctionData.FALLBACK_IMAGE;" />
              <div class="card-badges">
                ${auction.premium ? '<span class="badge badge-gold"><i class="fa-solid fa-gem"></i> Premium Lot</span>' : ''}
                ${isEnded ? '<span class="badge badge-danger">Auction Ended</span>' : '<span class="badge badge-success"><i class="fa-solid fa-circle" style="font-size:0.45rem;"></i> Live Bidding</span>'}
              </div>
            </div>
            <div class="gallery-thumbs">
              ${images
                .map(
                  (src, idx) => `
                <button type="button" class="gallery-thumb ${idx === 0 ? 'active' : ''}" data-thumb-src="${AH.escapeHTML(src)}">
                  <img src="${AH.escapeHTML(src)}" alt="View ${idx + 1}"
                       onerror="this.onerror=null;this.src=window.AuctionData.FALLBACK_IMAGE;" />
                </button>`
                )
                .join('')}
            </div>
          </div>

          <div class="details-card">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
              <span class="badge badge-navy">${AH.escapeHTML(auction.lotNumber || 'LOT')} · ${AH.escapeHTML(auction.category)}</span>
              <span style="font-size:0.82rem;color:var(--text-muted);"><i class="fa-solid fa-location-dot" style="color:var(--gold-dark);margin-right:4px;"></i>${AH.escapeHTML(auction.location || 'Global Saleroom')}</span>
            </div>

            <h1 class="details-title">${AH.escapeHTML(auction.title)}</h1>
            <p style="font-size:0.9rem;color:var(--text-muted);">
              ${bids.length} ${bids.length === 1 ? 'bid' : 'bids'} placed
              ${highestBid ? ` · Leading: <strong>${AH.escapeHTML(highestBid.bidderName)}</strong>` : ''}
            </p>

            <div class="countdown-box" id="detailCountdown">
              <div class="countdown-unit"><strong class="tabular" id="cdDays">${String(rem.days).padStart(2, '0')}</strong><span>Days</span></div>
              <div class="countdown-unit"><strong class="tabular" id="cdHours">${String(rem.hours).padStart(2, '0')}</strong><span>Hours</span></div>
              <div class="countdown-unit"><strong class="tabular" id="cdMins">${String(rem.minutes).padStart(2, '0')}</strong><span>Minutes</span></div>
              <div class="countdown-unit"><strong class="tabular" id="cdSecs">${String(rem.seconds).padStart(2, '0')}</strong><span>Seconds</span></div>
            </div>

            <div class="bid-summary-grid">
              <div>
                <span class="price-label">Starting Price</span>
                <span class="price-value muted tabular">${AH.formatCurrency(auction.startingPrice)}</span>
              </div>
              <div>
                <span class="price-label">${isEnded ? 'Winning Bid' : 'Current Highest'}</span>
                <span class="price-value tabular" style="color:var(--gold-dark);">${AH.formatCurrency(auction.currentBid)}</span>
              </div>
              <div>
                <span class="price-label">Min Next Bid</span>
                <span class="price-value tabular">${AH.formatCurrency(minNextBid)}</span>
              </div>
            </div>

            ${
              isEnded
                ? `<div style="padding:16px;border-radius:var(--radius-sm);background:var(--danger-bg);color:var(--danger);font-weight:600;margin-bottom:16px;">
                     <i class="fa-solid fa-lock" style="margin-right:6px;"></i> This auction has closed and is no longer accepting bids.
                     ${highestBid ? ` Winner: ${AH.escapeHTML(highestBid.bidderName)} at ${AH.formatCurrency(highestBid.amount)}.` : ''}
                   </div>`
                : user
                ? `<form id="placeBidForm" novalidate>
                     <label class="form-label" for="bidAmount" style="display:block;margin-bottom:6px;">Enter Your Bid (Minimum ${AH.formatCurrency(minNextBid)})</label>
                     <div class="bid-form-row">
                       <div class="bid-input-wrap">
                         <span class="prefix">$</span>
                         <input type="number" id="bidAmount" name="bidAmount" class="form-control tabular" min="${minNextBid}" step="50" value="${minNextBid}" required />
                       </div>
                       <button type="submit" class="btn btn-gold btn-lg">
                         <i class="fa-solid fa-gavel"></i> Place Bid
                       </button>
                     </div>
                     <p class="form-error" id="bidError" style="min-height:18px;margin-bottom:8px;"></p>
                     <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px;">
                       <button type="button" class="btn btn-outline btn-sm" data-quick-bid="${minNextBid}">${AH.formatCurrency(minNextBid)}</button>
                       <button type="button" class="btn btn-outline btn-sm" data-quick-bid="${minNextBid + auction.minIncrement}">${AH.formatCurrency(minNextBid + auction.minIncrement)}</button>
                       <button type="button" class="btn btn-outline btn-sm" data-quick-bid="${minNextBid + auction.minIncrement * 3}">${AH.formatCurrency(minNextBid + auction.minIncrement * 3)}</button>
                     </div>
                   </form>`
                : `<div style="padding:18px;border-radius:var(--radius-sm);background:var(--gold-light);border:1px solid rgba(212,165,116,0.45);margin-bottom:16px;">
                     <p style="font-size:0.9rem;margin-bottom:12px;">
                       <i class="fa-solid fa-shield-halved" style="color:var(--gold-dark);margin-right:6px;"></i>
                       Please sign in with a bidder account to place live bids on this lot.
                     </p>
                     <div style="display:flex;gap:10px;flex-wrap:wrap;">
                       <a href="login.html?redirect=${encodeURIComponent('auction-details.html?id=' + auction.id)}" class="btn btn-primary btn-sm">Sign In to Bid</a>
                       <a href="register.html" class="btn btn-outline btn-sm">Create Account</a>
                     </div>
                   </div>`
            }

            <button type="button" class="btn btn-outline btn-block" data-watch-btn="${AH.escapeHTML(auction.id)}">
              <i class="fa-${inWatchlist ? 'solid' : 'regular'} fa-heart" style="${inWatchlist ? 'color:#C92A3E;' : ''}"></i>
              <span data-watch-label>${inWatchlist ? 'Saved in Watchlist' : 'Add to Watchlist'}</span>
            </button>

            <div class="seller-box">
              <span class="seller-avatar">${AH.escapeHTML(AH.getInitials(auction.sellerName))}</span>
              <div>
                <strong style="display:block;">${AH.escapeHTML(auction.sellerName)}</strong>
                <span style="font-size:0.82rem;color:var(--text-muted);">${AH.escapeHTML(auction.sellerCompany || 'Verified Consignor')} · <i class="fa-solid fa-star" style="color:var(--gold);"></i> ${AH.escapeHTML(auction.sellerRating || '4.9 / 5.0')}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="details-tabs">
          <div class="tab-buttons">
            <button type="button" class="tab-btn active" data-tab="desc">Description & Provenance</button>
            <button type="button" class="tab-btn" data-tab="bids">Bid History (${bids.length})</button>
            <button type="button" class="tab-btn" data-tab="terms">Shipping & Terms</button>
          </div>
          <div class="tab-panel active" id="tab-desc">
            <p style="font-size:1rem;line-height:1.8;color:var(--text-secondary);margin-bottom:24px;">${AH.escapeHTML(auction.description)}</p>
            <div class="table-wrap">
              <table class="data-table">
                <tbody>
                  <tr><th style="width:220px;">Condition</th><td>${AH.escapeHTML(auction.condition || 'Specialist Inspected')}</td></tr>
                  <tr><th>Provenance</th><td>${AH.escapeHTML(auction.provenance || 'Verified Private Collection')}</td></tr>
                  <tr><th>Dimensions / Spec</th><td>${AH.escapeHTML(auction.dimensions || 'Available on request')}</td></tr>
                  <tr><th>Closing Date</th><td>${AH.formatDateTime(auction.endTime)}</td></tr>
                  <tr><th>Minimum Increment</th><td>${AH.formatCurrency(auction.minIncrement)}</td></tr>
                </tbody>
              </table>
            </div>
          </div>
          <div class="tab-panel" id="tab-bids">
            ${
              bids.length
                ? `<div class="table-wrap">
                     <table class="data-table">
                       <thead>
                         <tr><th>Bidder</th><th>Bid Amount</th><th>Time</th><th>Status</th></tr>
                       </thead>
                       <tbody>
                         ${bids
                           .map(
                             (b, i) => `
                           <tr>
                             <td><strong>${AH.escapeHTML(b.bidderName)}</strong></td>
                             <td class="tabular" style="font-weight:700;">${AH.formatCurrency(b.amount)}</td>
                             <td>${AH.formatDateTime(b.timestamp)}</td>
                             <td>${i === 0 ? `<span class="badge badge-${isEnded ? 'success' : 'gold'}">${isEnded ? 'Winning Bid' : 'Highest Bid'}</span>` : '<span class="badge badge-info">Outbid</span>'}</td>
                           </tr>`
                           )
                           .join('')}
                       </tbody>
                     </table>
                   </div>`
                : '<p style="color:var(--text-muted);">No bids yet. Be the first collector to open bidding on this lot.</p>'
            }
          </div>
          <div class="tab-panel" id="tab-terms">
            <ul style="display:flex;flex-direction:column;gap:12px;color:var(--text-secondary);font-size:0.94rem;">
              <li><i class="fa-solid fa-check" style="color:var(--gold-dark);margin-right:8px;"></i><strong>Buyer's Premium:</strong> A 10% simulated buyer's premium applies to all winning hammer prices.</li>
              <li><i class="fa-solid fa-check" style="color:var(--gold-dark);margin-right:8px;"></i><strong>Insured Logistics:</strong> White-glove global crating and transit insurance arranged within 5 business days.</li>
              <li><i class="fa-solid fa-check" style="color:var(--gold-dark);margin-right:8px;"></i><strong>Authenticity Guarantee:</strong> Every lot is backed by specialist vetting and documented provenance archives.</li>
            </ul>
          </div>
        </div>
      `;

      // Gallery switching
      container.querySelectorAll('[data-thumb-src]').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.getElementById('mainGalleryImg').src = btn.getAttribute('data-thumb-src');
          container.querySelectorAll('[data-thumb-src]').forEach((t) => t.classList.remove('active'));
          btn.classList.add('active');
        });
      });

      // Tabs switching
      container.querySelectorAll('[data-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const target = btn.getAttribute('data-tab');
          container.querySelectorAll('[data-tab]').forEach((b) => b.classList.remove('active'));
          container.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
          btn.classList.add('active');
          document.getElementById(`tab-${target}`)?.classList.add('active');
        });
      });

      // Quick bid chips
      container.querySelectorAll('[data-quick-bid]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const input = document.getElementById('bidAmount');
          if (input) input.value = btn.getAttribute('data-quick-bid');
        });
      });

      // Place Bid Handler
      const bidForm = document.getElementById('placeBidForm');
      bidForm?.addEventListener('submit', (e) => {
        e.preventDefault();
        const errEl = document.getElementById('bidError');
        if (errEl) errEl.textContent = '';

        const latestUser = Storage.getCurrentUser();
        if (!latestUser) {
          AH.showToast('Please sign in to place a bid.', 'error');
          return;
        }

        const latestAuction = Storage.getAuctionById(auction.id);
        if (!latestAuction || latestAuction.status === 'ended' || latestAuction.endTime <= Date.now()) {
          if (errEl) errEl.textContent = 'This auction has ended and can no longer accept bids.';
          AH.showToast('Bidding is closed for this lot.', 'error');
          render();
          return;
        }

        const amount = Number(bidForm.bidAmount.value);
        const requiredMin = latestAuction.currentBid + (latestAuction.minIncrement || 100);

        if (!Number.isFinite(amount) || amount < requiredMin) {
          const msg = `Bid must be at least ${AH.formatCurrency(requiredMin)} (current bid + ${AH.formatCurrency(latestAuction.minIncrement)} increment).`;
          if (errEl) errEl.textContent = msg;
          AH.showToast(msg, 'error');
          return;
        }

        // Previous highest bidder notification
        const prevTop = Storage.getBidsByAuction(latestAuction.id)[0];
        if (prevTop && prevTop.userId !== latestUser.id) {
          Storage.addNotification(
            prevTop.userId,
            `Outbid on ${latestAuction.lotNumber}`,
            `${latestUser.name} placed a higher bid of ${AH.formatCurrency(amount)} on "${latestAuction.title}".`,
            'warning'
          );
        }

        // Record new bid
        const allBids = Storage.getBids();
        allBids.unshift({
          id: 'bid-' + Date.now(),
          auctionId: latestAuction.id,
          userId: latestUser.id,
          bidderName: latestUser.name,
          amount,
          timestamp: Date.now()
        });
        Storage.saveBids(allBids);

        // Update auction current bid
        const allAuctions = Storage.getAuctions();
        const targetAuction = allAuctions.find((a) => a.id === latestAuction.id);
        if (targetAuction) {
          targetAuction.currentBid = amount;
          Storage.saveAuctions(allAuctions);
        }

        // Notifications for bidder & seller
        Storage.addNotification(
          latestUser.id,
          'Bid Placed Successfully',
          `You are now the highest bidder on ${latestAuction.lotNumber} at ${AH.formatCurrency(amount)}.`,
          'success'
        );
        if (latestAuction.sellerId) {
          Storage.addNotification(
            latestAuction.sellerId,
            `New Bid on ${latestAuction.lotNumber}`,
            `${latestUser.name} bid ${AH.formatCurrency(amount)} on "${latestAuction.title}".`,
            'success'
          );
        }

        AH.showToast(`Your bid of ${AH.formatCurrency(amount)} is now the highest bid!`, 'success', 'Bid Confirmed');
        AH.renderHeader();
        render();
      });

      // Live detail countdown updater
      if (timerInterval) clearInterval(timerInterval);
      timerInterval = setInterval(() => {
        const r = AH.getRemainingParts(auction.endTime);
        const d = document.getElementById('cdDays');
        const h = document.getElementById('cdHours');
        const m = document.getElementById('cdMins');
        const s = document.getElementById('cdSecs');
        if (!d) return clearInterval(timerInterval);
        d.textContent = String(r.days).padStart(2, '0');
        h.textContent = String(r.hours).padStart(2, '0');
        m.textContent = String(r.minutes).padStart(2, '0');
        s.textContent = String(r.seconds).padStart(2, '0');
        if (r.ended && auction.status !== 'ended') {
          clearInterval(timerInterval);
          render();
        }
      }, 1000);
    }

    // Related Auctions
    const relEl = document.getElementById('relatedAuctions');
    if (relEl) {
      const related = Storage.getAuctions()
        .filter((a) => a.id !== auction.id && (a.category === auction.category || a.featured))
        .slice(0, 3);
      relEl.innerHTML = related.map(AH.renderAuctionCard).join('');
    }

    render();
  }

  document.addEventListener('DOMContentLoaded', initDetailsPage);
})();
