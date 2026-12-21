/* ==========================================================================
   AUCTION HOUSE — Auctions Listing Page (Search, Filter, Sort, Grid/List)
   ========================================================================== */

(function () {
  function initAuctionsPage() {
    const grid = document.getElementById('auctionsGrid');
    if (!grid) return;

    const searchInput = document.getElementById('searchInput');
    const categorySelect = document.getElementById('categoryFilter');
    const priceSelect = document.getElementById('priceFilter');
    const sortSelect = document.getElementById('sortSelect');
    const premiumCheck = document.getElementById('premiumFilter');
    const premiumChip = document.getElementById('premiumChip');
    const resetBtn = document.getElementById('resetFiltersBtn');
    const resultCount = document.getElementById('resultCount');
    const gridBtn = document.getElementById('gridViewBtn');
    const listBtn = document.getElementById('listViewBtn');

    // Populate category dropdown
    if (categorySelect && categorySelect.options.length <= 1) {
      AuctionData.CATEGORIES.forEach((cat) => {
        const opt = document.createElement('option');
        opt.value = cat.slug;
        opt.textContent = cat.name;
        categorySelect.appendChild(opt);
      });
    }

    // Read URL query params
    const params = new URLSearchParams(window.location.search);
    if (params.get('category')) categorySelect.value = params.get('category');
    if (params.get('q')) searchInput.value = params.get('q');
    if (params.get('premium') === '1') {
      premiumCheck.checked = true;
      premiumChip?.classList.add('active');
    }

    function applyFilters() {
      let list = Storage.getAuctions();
      const query = (searchInput.value || '').trim().toLowerCase();
      const category = categorySelect.value;
      const priceRange = priceSelect.value;
      const sortBy = sortSelect.value;
      const onlyPremium = premiumCheck.checked;

      if (query) {
        list = list.filter(
          (a) =>
            a.title.toLowerCase().includes(query) ||
            a.category.toLowerCase().includes(query) ||
            a.description.toLowerCase().includes(query) ||
            (a.lotNumber || '').toLowerCase().includes(query)
        );
      }

      if (category && category !== 'all') {
        list = list.filter((a) => a.category === category);
      }

      if (onlyPremium) {
        list = list.filter((a) => a.premium);
      }

      if (priceRange && priceRange !== 'all') {
        const [minStr, maxStr] = priceRange.split('-');
        const min = Number(minStr) || 0;
        const max = maxStr === 'max' ? Infinity : Number(maxStr);
        list = list.filter((a) => a.currentBid >= min && a.currentBid <= max);
      }

      // Sorting
      switch (sortBy) {
        case 'ending_soon':
          list.sort((a, b) => {
            const aEnded = a.status === 'ended' || a.endTime <= Date.now();
            const bEnded = b.status === 'ended' || b.endTime <= Date.now();
            if (aEnded !== bEnded) return aEnded ? 1 : -1;
            return a.endTime - b.endTime;
          });
          break;
        case 'highest_bid':
          list.sort((a, b) => b.currentBid - a.currentBid);
          break;
        case 'lowest_bid':
          list.sort((a, b) => a.currentBid - b.currentBid);
          break;
        case 'featured':
        default:
          list.sort((a, b) => Number(b.featured) - Number(a.featured) || a.endTime - b.endTime);
          break;
      }

      if (resultCount) {
        resultCount.textContent = `${list.length} ${list.length === 1 ? 'lot' : 'lots'} found`;
      }

      if (!list.length) {
        grid.innerHTML = `
          <div class="empty-state" style="grid-column:1 / -1;">
            <i class="fa-solid fa-magnifying-glass"></i>
            <h3>No Matching Lots Found</h3>
            <p>Try adjusting your search keywords, category, or price range to discover more treasures.</p>
            <button type="button" class="btn btn-primary btn-sm" id="emptyResetBtn">Clear Filters</button>
          </div>`;
        document.getElementById('emptyResetBtn')?.addEventListener('click', resetFilters);
        return;
      }

      grid.innerHTML = list.map(AH.renderAuctionCard).join('');
    }

    function resetFilters() {
      searchInput.value = '';
      categorySelect.value = 'all';
      priceSelect.value = 'all';
      sortSelect.value = 'featured';
      premiumCheck.checked = false;
      premiumChip?.classList.remove('active');
      applyFilters();
    }

    searchInput.addEventListener('input', applyFilters);
    categorySelect.addEventListener('change', applyFilters);
    priceSelect.addEventListener('change', applyFilters);
    sortSelect.addEventListener('change', applyFilters);
    premiumCheck.addEventListener('change', () => {
      premiumChip?.classList.toggle('active', premiumCheck.checked);
      applyFilters();
    });
    resetBtn?.addEventListener('click', resetFilters);

    gridBtn?.addEventListener('click', () => {
      grid.classList.remove('list-view');
      gridBtn.classList.add('active');
      listBtn?.classList.remove('active');
    });

    listBtn?.addEventListener('click', () => {
      grid.classList.add('list-view');
      listBtn.classList.add('active');
      gridBtn?.classList.remove('active');
    });

    applyFilters();
  }

  document.addEventListener('DOMContentLoaded', initAuctionsPage);
})();
