/* ==========================================================================
   AUCTION HOUSE — Seed Data Structures
   Separate structures for Auctions, Users, Bids, Watchlists, Notifications
   ========================================================================== */

(function (window) {
  const now = Date.now();
  const HOUR = 60 * 60 * 1000;
  const DAY = 24 * HOUR;

  // Fallback inline SVG data URL for any image load failure
  const FALLBACK_IMAGE =
    'data:image/svg+xml;charset=UTF-8,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
        <rect width="800" height="600" fill="#1A1A2E"/>
        <rect x="28" y="28" width="744" height="544" fill="none" stroke="#D4A574" stroke-width="2" opacity="0.5"/>
        <text x="400" y="290" fill="#D4A574" font-family="Georgia,serif" font-size="38" text-anchor="middle" letter-spacing="6">AUCTION HOUSE</text>
        <text x="400" y="335" fill="#FFFFFF" font-family="Arial,sans-serif" font-size="16" text-anchor="middle" opacity="0.7" letter-spacing="3">CURATED LOT IMAGE</text>
      </svg>`
    );

  // 1. CATEGORIES
  const CATEGORIES = [
    {
      name: 'Fine Art',
      slug: 'Fine Art',
      countLabel: 'Paintings & Sculptures',
      image: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=900&q=80'
    },
    {
      name: 'Luxury Watches',
      slug: 'Luxury Watches',
      countLabel: 'Swiss Timepieces',
      image: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=900&q=80'
    },
    {
      name: 'Rare Jewelry',
      slug: 'Rare Jewelry',
      countLabel: 'Diamonds & Heritage Gems',
      image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=900&q=80'
    },
    {
      name: 'Antiques',
      slug: 'Antiques',
      countLabel: 'Period Furniture & Porcelain',
      image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=900&q=80'
    },
    {
      name: 'Classic Cars',
      slug: 'Classic Cars',
      countLabel: 'Collector Automobiles',
      image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80'
    },
    {
      name: 'Collectibles',
      slug: 'Collectibles',
      countLabel: 'Wine, Coins & Memorabilia',
      image: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=900&q=80'
    }
  ];

  // 2. USERS
  const INITIAL_USERS = [
    {
      id: 'usr-bidder-1',
      name: 'Aarav Mehta',
      email: 'bidder@auctionhouse.com',
      password: 'Password123',
      role: 'bidder',
      phone: '+91 98201 44520',
      city: 'Mumbai, India',
      verified: true,
      joinedAt: '2025-02-14'
    },
    {
      id: 'usr-seller-1',
      name: 'Claire Kensington',
      email: 'seller@auctionhouse.com',
      password: 'Password123',
      role: 'seller',
      phone: '+44 20 7946 0821',
      city: 'London, UK',
      verified: true,
      company: 'Kensington Fine Estates',
      joinedAt: '2024-09-03'
    },
    {
      id: 'usr-bidder-2',
      name: 'Sophia Laurent',
      email: 'sophia@collector.com',
      password: 'Password123',
      role: 'bidder',
      phone: '+33 1 42 68 55 10',
      city: 'Paris, France',
      verified: true,
      joinedAt: '2025-01-19'
    },
    {
      id: 'usr-seller-2',
      name: 'Julian Vance',
      email: 'julian@vancegallery.com',
      password: 'Password123',
      role: 'seller',
      phone: '+1 212 555 0194',
      city: 'New York, USA',
      verified: true,
      company: 'Vance Modern & Contemporary',
      joinedAt: '2024-06-22'
    }
  ];

  // 3. AUCTIONS
  const INITIAL_AUCTIONS = [
    {
      id: 'auc-101',
      lotNumber: 'LOT 101',
      title: 'Midnight Reverie — Oil on Canvas (1928)',
      category: 'Fine Art',
      description:
        'An exceptional early modernist oil painting depicting nocturnal harbor reflections in luminous cobalt and ochre impasto. Accompanied by full museum provenance, ultraviolet condition report, and gilded oak frame restored in Geneva.',
      startingPrice: 18000,
      currentBid: 24500,
      minIncrement: 500,
      featured: true,
      premium: true,
      status: 'active',
      sellerId: 'usr-seller-2',
      sellerName: 'Julian Vance',
      sellerCompany: 'Vance Modern & Contemporary',
      sellerRating: '4.9 / 5.0',
      location: 'New York Gallery',
      condition: 'Excellent — Archival Restored',
      provenance: 'Private Estate, Zurich (1964–2024)',
      dimensions: '92 × 118 cm (Framed)',
      endTime: now + 5 * HOUR + 24 * 60 * 1000,
      images: [
        'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1549887534-1541e9326642?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1547891654-e66ed7ebb968?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1578301978018-3005759f48f7?auto=format&fit=crop&w=1000&q=80'
      ]
    },
    {
      id: 'auc-102',
      lotNumber: 'LOT 102',
      title: 'Geneve Perpetual Calendar Chronograph in 18k Rose Gold',
      category: 'Luxury Watches',
      description:
        'A collector-grade Swiss perpetual calendar chronograph housed in a 40mm 18k rose gold case with sapphire exhibition caseback, moonphase aperture, and original alligator leather strap. Complete with mahogany presentation box and archive extract.',
      startingPrice: 28000,
      currentBid: 36500,
      minIncrement: 1000,
      featured: true,
      premium: true,
      status: 'active',
      sellerId: 'usr-seller-1',
      sellerName: 'Claire Kensington',
      sellerCompany: 'Kensington Fine Estates',
      sellerRating: '5.0 / 5.0',
      location: 'London Saleroom',
      condition: 'Mint — Serviced 2025',
      provenance: 'Single-Owner Geneva Vault',
      dimensions: '40 mm Case Diameter',
      endTime: now + 2 * DAY + 7 * HOUR,
      images: [
        'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=1000&q=80'
      ]
    },
    {
      id: 'auc-103',
      lotNumber: 'LOT 103',
      title: 'Imperial Ceylon Sapphire & Diamond Necklace',
      category: 'Rare Jewelry',
      description:
        'Hand-set platinum collar featuring a 6.4-carat unheated cornflower blue Ceylon sapphire framed by 34 marquise and brilliant-cut VVS1 diamonds totaling 11.2 carats. Certified by GIA and Gubelin Gem Lab.',
      startingPrice: 42000,
      currentBid: 54000,
      minIncrement: 1500,
      featured: true,
      premium: true,
      status: 'active',
      sellerId: 'usr-seller-1',
      sellerName: 'Claire Kensington',
      sellerCompany: 'Kensington Fine Estates',
      sellerRating: '5.0 / 5.0',
      location: 'London Saleroom',
      condition: 'Pristine — Unheated Gem',
      provenance: 'European Aristocratic Collection',
      dimensions: '42 cm Length · 44 g',
      endTime: now + 11 * HOUR + 15 * 60 * 1000,
      images: [
        'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1000&q=80'
      ]
    },
    {
      id: 'auc-104',
      lotNumber: 'LOT 104',
      title: '1967 Vintage Grand Touring Coupe — Matching Numbers',
      category: 'Classic Cars',
      description:
        'A concours-winning European grand tourer finished in midnight slate over cognac Connolly leather. Full nut-and-bolt restoration completed in Milan with documented heritage certificate and only 1,400 miles since completion.',
      startingPrice: 95000,
      currentBid: 118000,
      minIncrement: 2500,
      featured: true,
      premium: true,
      status: 'active',
      sellerId: 'usr-seller-1',
      sellerName: 'Claire Kensington',
      sellerCompany: 'Kensington Fine Estates',
      sellerRating: '5.0 / 5.0',
      location: 'Geneva Pavillion',
      condition: 'Concours Grade 1',
      provenance: 'Two Registered Owners Since 1967',
      dimensions: '4,320 mm Length · Manual',
      endTime: now + 4 * DAY + 3 * HOUR,
      images: [
        'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1544636331-e26879cd4d9b?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1000&q=80'
      ]
    },
    {
      id: 'auc-105',
      lotNumber: 'LOT 105',
      title: 'Qing Dynasty Blue & White Porcelain Vase Pair',
      category: 'Antiques',
      description:
        'Matched pair of late 18th-century hand-painted cobalt blue porcelain baluster vases adorned with imperial lotus scrollwork and bronze ormolu mounts. Includes custom velvet-lined display cases.',
      startingPrice: 8500,
      currentBid: 11200,
      minIncrement: 300,
      featured: true,
      premium: false,
      status: 'active',
      sellerId: 'usr-seller-1',
      sellerName: 'Claire Kensington',
      sellerCompany: 'Kensington Fine Estates',
      sellerRating: '5.0 / 5.0',
      location: 'London Saleroom',
      condition: 'Very Good — Minor Age Craquelure',
      provenance: 'Oxfordshire Manor Estate',
      dimensions: '38 cm Height Each',
      endTime: now + 3 * HOUR + 40 * 60 * 1000,
      images: [
        'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1582555172866-f73bb12a2ab3?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1000&q=80'
      ]
    },
    {
      id: 'auc-106',
      lotNumber: 'LOT 106',
      title: 'Bordeaux Grand Cru Vertical Collection (1982–2005)',
      category: 'Collectibles',
      description:
        'Rare six-magnum wooden cellar case spanning the most celebrated Bordeaux vintages. Stored undisturbed in temperature-controlled limestone vaults since initial release with pristine labels and high neck fill levels.',
      startingPrice: 9200,
      currentBid: 12800,
      minIncrement: 400,
      featured: true,
      premium: false,
      status: 'active',
      sellerId: 'usr-seller-2',
      sellerName: 'Julian Vance',
      sellerCompany: 'Vance Modern & Contemporary',
      sellerRating: '4.9 / 5.0',
      location: 'Paris Cellar Vault',
      condition: 'Bonded Cellar Provenance',
      provenance: 'Chateau Direct Allocation',
      dimensions: '6 × 1.5L Magnums (OWC)',
      endTime: now + 1 * DAY + 16 * HOUR,
      images: [
        'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1516594915697-87eb3b1c14ea?auto=format&fit=crop&w=1000&q=80'
      ]
    },
    {
      id: 'auc-107',
      lotNumber: 'LOT 107',
      title: 'Classical Marble Bust of Apollo — 19th Century',
      category: 'Fine Art',
      description:
        'Finely carved Carrara marble sculpture attributed to the Roman neoclassical school, standing atop a veined Verdi Antico plinth. Remarkable drapery detail and serene natural patina.',
      startingPrice: 14000,
      currentBid: 16800,
      minIncrement: 500,
      featured: false,
      premium: true,
      status: 'active',
      sellerId: 'usr-seller-2',
      sellerName: 'Julian Vance',
      sellerCompany: 'Vance Modern & Contemporary',
      sellerRating: '4.9 / 5.0',
      location: 'New York Gallery',
      condition: 'Fine — Original Plinth',
      provenance: 'Milanese Villa Collection',
      dimensions: '68 cm Total Height',
      endTime: now + 3 * DAY + 5 * HOUR,
      images: [
        'https://images.unsplash.com/photo-1544531586-fde5298cdd40?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1582555172866-f73bb12a2ab3?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1549887534-1541e9326642?auto=format&fit=crop&w=1000&q=80'
      ]
    },
    {
      id: 'auc-108',
      lotNumber: 'LOT 108',
      title: 'Heritage Automatic Diver — Limited Edition Steel',
      category: 'Luxury Watches',
      description:
        'Numbered 142 of 300 pieces, this stainless steel vintage-reissue diver boasts a gilt sunburst dial, ceramic rotating bezel, and COSC-certified in-house automatic movement with 70-hour power reserve.',
      startingPrice: 5200,
      currentBid: 6400,
      minIncrement: 200,
      featured: false,
      premium: false,
      status: 'active',
      sellerId: 'usr-seller-1',
      sellerName: 'Claire Kensington',
      sellerCompany: 'Kensington Fine Estates',
      sellerRating: '5.0 / 5.0',
      location: 'London Saleroom',
      condition: 'Unworn — Full Set',
      provenance: 'Authorized Dealer Allocation',
      dimensions: '39 mm Case · 200m WR',
      endTime: now + 8 * HOUR + 50 * 60 * 1000,
      images: [
        'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=1000&q=80'
      ]
    },
    {
      id: 'auc-109',
      lotNumber: 'LOT 109',
      title: 'Art Deco Emerald & Baguette Diamond Ring',
      category: 'Rare Jewelry',
      description:
        'Circa 1930 geometric platinum cocktail ring centered with a vivid green 3.8-carat Colombian emerald flanked by stepped baguette diamonds. An iconic example of Parisian Art Deco craftsmanship.',
      startingPrice: 15500,
      currentBid: 19200,
      minIncrement: 500,
      featured: false,
      premium: true,
      status: 'active',
      sellerId: 'usr-seller-2',
      sellerName: 'Julian Vance',
      sellerCompany: 'Vance Modern & Contemporary',
      sellerRating: '4.9 / 5.0',
      location: 'New York Gallery',
      condition: 'Excellent Period Condition',
      provenance: 'Estate of Lady E. Moreau',
      dimensions: 'Ring Size US 6.5',
      endTime: now + 5 * DAY + 12 * HOUR,
      images: [
        'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1000&q=80'
      ]
    },
    {
      id: 'auc-110',
      lotNumber: 'LOT 110',
      title: 'Louis XVI Gilded Walnut Library Armchair',
      category: 'Antiques',
      description:
        'Elegant French neoclassical armchair featuring hand-carved floral crests, fluted tapered legs, and contemporary Belgian champagne-silk upholstery.',
      startingPrice: 3800,
      currentBid: 4700,
      minIncrement: 150,
      featured: false,
      premium: false,
      status: 'active',
      sellerId: 'usr-seller-1',
      sellerName: 'Claire Kensington',
      sellerCompany: 'Kensington Fine Estates',
      sellerRating: '5.0 / 5.0',
      location: 'Paris Salon',
      condition: 'Professionally Reupholstered',
      provenance: 'Lyon Chateau Contents',
      dimensions: '96 × 64 × 60 cm',
      endTime: now + 6 * DAY,
      images: [
        'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1582555172866-f73bb12a2ab3?auto=format&fit=crop&w=1000&q=80'
      ]
    },
    {
      id: 'auc-111',
      lotNumber: 'LOT 111',
      title: 'First-Edition Signed Leatherbound Literary Archive',
      category: 'Collectibles',
      description:
        'Curated set of four early 20th-century first-edition hardcovers bound in full Moroccan leather with gold-leaf deckled edges and verified archival signatures.',
      startingPrice: 4200,
      currentBid: 5600,
      minIncrement: 200,
      featured: false,
      premium: false,
      status: 'active',
      sellerId: 'usr-seller-2',
      sellerName: 'Julian Vance',
      sellerCompany: 'Vance Modern & Contemporary',
      sellerRating: '4.9 / 5.0',
      location: 'New York Gallery',
      condition: 'Near Fine — Custom Slipcases',
      provenance: 'Private Boston Library',
      dimensions: 'Octavo · 4 Volumes',
      endTime: now + 1 * DAY + 4 * HOUR,
      images: [
        'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=1000&q=80'
      ]
    },
    {
      id: 'auc-112',
      lotNumber: 'LOT 112',
      title: 'Chromatic Horizon — Contemporary Abstract Triptych',
      category: 'Fine Art',
      description:
        'Vibrant three-panel contemporary acrylic and gold-leaf composition celebrating coastal horizons. Sold recently as part of our Autumn Evening Modernist Sale.',
      startingPrice: 6000,
      currentBid: 8900,
      minIncrement: 300,
      featured: false,
      premium: false,
      status: 'ended',
      sellerId: 'usr-seller-1',
      sellerName: 'Claire Kensington',
      sellerCompany: 'Kensington Fine Estates',
      sellerRating: '5.0 / 5.0',
      location: 'London Saleroom',
      condition: 'Mint — Signed Verso',
      provenance: 'Artist Studio Direct',
      dimensions: '180 × 90 cm Overall',
      endTime: now - 3 * DAY,
      images: [
        'https://images.unsplash.com/photo-1547891654-e66ed7ebb968?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1549887534-1541e9326642?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1578301978018-3005759f48f7?auto=format&fit=crop&w=1000&q=80'
      ]
    }
  ];

  // 4. BIDS
  const INITIAL_BIDS = [
    {
      id: 'bid-1',
      auctionId: 'auc-101',
      userId: 'usr-bidder-2',
      bidderName: 'Sophia Laurent',
      amount: 21000,
      timestamp: now - 16 * HOUR
    },
    {
      id: 'bid-2',
      auctionId: 'auc-101',
      userId: 'usr-bidder-1',
      bidderName: 'Aarav Mehta',
      amount: 24500,
      timestamp: now - 4 * HOUR
    },
    {
      id: 'bid-3',
      auctionId: 'auc-102',
      userId: 'usr-bidder-1',
      bidderName: 'Aarav Mehta',
      amount: 34000,
      timestamp: now - 20 * HOUR
    },
    {
      id: 'bid-4',
      auctionId: 'auc-102',
      userId: 'usr-bidder-2',
      bidderName: 'Sophia Laurent',
      amount: 36500,
      timestamp: now - 2 * HOUR
    },
    {
      id: 'bid-5',
      auctionId: 'auc-103',
      userId: 'usr-bidder-2',
      bidderName: 'Sophia Laurent',
      amount: 54000,
      timestamp: now - 5 * HOUR
    },
    {
      id: 'bid-6',
      auctionId: 'auc-104',
      userId: 'usr-bidder-1',
      bidderName: 'Aarav Mehta',
      amount: 118000,
      timestamp: now - 6 * HOUR
    },
    {
      id: 'bid-7',
      auctionId: 'auc-105',
      userId: 'usr-bidder-2',
      bidderName: 'Sophia Laurent',
      amount: 11200,
      timestamp: now - 3 * HOUR
    },
    {
      id: 'bid-8',
      auctionId: 'auc-106',
      userId: 'usr-bidder-1',
      bidderName: 'Aarav Mehta',
      amount: 12800,
      timestamp: now - 7 * HOUR
    },
    {
      id: 'bid-9',
      auctionId: 'auc-112',
      userId: 'usr-bidder-1',
      bidderName: 'Aarav Mehta',
      amount: 8900,
      timestamp: now - 3 * DAY - 2 * HOUR
    }
  ];

  // 5. WATCHLISTS (userId -> array of auctionIds)
  const INITIAL_WATCHLISTS = {
    'usr-bidder-1': ['auc-101', 'auc-103', 'auc-105'],
    'usr-bidder-2': ['auc-102', 'auc-104']
  };

  // 6. NOTIFICATIONS (userId -> array of notifications)
  const INITIAL_NOTIFICATIONS = {
    'usr-bidder-1': [
      {
        id: 'ntf-1',
        title: 'Auction Won: Chromatic Horizon',
        message: 'Congratulations! You won LOT 112 with a final bid of $8,900.',
        type: 'success',
        read: false,
        timestamp: now - 3 * DAY
      },
      {
        id: 'ntf-2',
        title: 'Ending Soon: Midnight Reverie',
        message: 'LOT 101 is closing in less than 6 hours. You currently hold the highest bid.',
        type: 'warning',
        read: false,
        timestamp: now - 1 * HOUR
      },
      {
        id: 'ntf-3',
        title: 'Outbid Alert: Perpetual Chronograph',
        message: 'Another collector placed a bid of $36,500 on LOT 102.',
        type: 'info',
        read: true,
        timestamp: now - 2 * HOUR
      }
    ],
    'usr-seller-1': [
      {
        id: 'ntf-4',
        title: 'New Bid on LOT 102',
        message: 'Sophia Laurent placed a bid of $36,500 on your watch listing.',
        type: 'success',
        read: false,
        timestamp: now - 2 * HOUR
      }
    ]
  };

  // 7. SIMULATED PAYMENT HISTORY
  const INITIAL_PAYMENTS = [
    {
      id: 'PAY-90421',
      userId: 'usr-bidder-1',
      auctionId: 'auc-112',
      itemTitle: 'Chromatic Horizon — Contemporary Abstract Triptych',
      amount: 8900,
      buyerPremium: 890,
      total: 9790,
      method: 'Wire Transfer •••• 4821',
      status: 'Settled',
      date: '2026-12-18'
    },
    {
      id: 'PAY-88714',
      userId: 'usr-bidder-1',
      auctionId: 'deposit-01',
      itemTitle: 'Bidder Registration Verification Deposit (Refundable)',
      amount: 500,
      buyerPremium: 0,
      total: 500,
      method: 'Visa Platinum •••• 9012',
      status: 'Verified',
      date: '2026-11-29'
    }
  ];

  // 8. UPCOMING EVENTS
  const UPCOMING_EVENTS = [
    {
      date: 'January 14, 2027 · 18:00 GMT',
      title: 'Evening Sale: Impressionist & Modern Masters',
      description: 'Thirty-two museum-caliber works from private European collections offered live from our London saleroom.',
      location: 'London & Online',
      lots: '32 Lots'
    },
    {
      date: 'January 28, 2027 · 14:00 EST',
      title: 'Haute Horlogerie & Rare Complications',
      description: 'Curated showcase of vintage chronographs, tourbillons, and independent Swiss watchmakers.',
      location: 'New York & Online',
      lots: '48 Lots'
    },
    {
      date: 'February 11, 2027 · 16:00 CET',
      title: 'Classic Coachbuilt Automobiles & Automobilia',
      description: 'Investment-grade grand tourers and historic racing cars presented with complete restoration dossiers.',
      location: 'Geneva Pavillion',
      lots: '19 Lots'
    }
  ];

  // 9. TESTIMONIALS
  const TESTIMONIALS = [
    {
      quote: 'Every lot is thoroughly researched, transparently documented, and presented with the poise of a historic Bond Street house. Acquiring my perpetual calendar here was effortless.',
      name: 'Vikramaditya Rao',
      role: 'Horology Collector, Bengaluru',
      initials: 'VR'
    },
    {
      quote: 'As a consignor, Auction House achieved 38% above our pre-sale estimate on an estate oil painting. Their live bidding tools and global collector network are remarkable.',
      name: 'Eleanor Sterling',
      role: 'Estate Trustee, London',
      initials: 'ES'
    },
    {
      quote: 'The real-time countdowns, instant outbid alerts, and clean provenance tabs give me complete confidence whether bidding from Paris or traveling abroad.',
      name: 'Marc-Antoine Dubois',
      role: 'Art Advisor, Paris',
      initials: 'MD'
    }
  ];

  // 10. TEAM MEMBERS
  const TEAM_MEMBERS = [
    {
      name: 'Victoria Ashworth',
      role: 'Chief Executive & Senior Auctioneer',
      image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=700&q=80'
    },
    {
      name: 'Arthur Pendelton',
      role: 'Head of Fine Art & Estates',
      image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=700&q=80'
    },
    {
      name: 'Rohan Deshmukh',
      role: 'Director of Horology & Digital Sales',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=700&q=80'
    },
    {
      name: 'Camille Moreau',
      role: 'Specialist, Rare Jewelry & Gems',
      image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=700&q=80'
    }
  ];

  // 11. BLOG ARTICLES
  const BLOG_ARTICLES = [
    {
      id: 'art-1',
      category: 'Market Insights',
      title: 'Why Digital-First Collectors Are Redefining the 2026 Evening Sale',
      excerpt: 'Global participation in live online bidding rose 42% this year, bringing younger connoisseurs into categories traditionally dominated by private room bidders.',
      date: 'December 12, 2026',
      readTime: '6 min read',
      author: 'Victoria Ashworth',
      featured: true,
      image: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1100&q=80',
      content: 'Over the past twelve months, the auction landscape has experienced a quiet transformation. Collectors in Mumbai, Singapore, Zurich, and New York now compete seamlessly in real time, supported by high-resolution imagery, transparent condition reports, and verified provenance archives. While the romance of the gavel endures, digital precision has expanded liquidity and trust across every luxury category.'
    },
    {
      id: 'art-2',
      category: 'Horology',
      title: 'Inside the Rise of Rose Gold Perpetual Calendars',
      excerpt: 'Classic 38–40mm dress complications continue to outperform oversized sport models at international timepiece auctions.',
      date: 'December 5, 2026',
      readTime: '4 min read',
      author: 'Rohan Deshmukh',
      image: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=900&q=80',
      content: 'Seasoned horologists are increasingly pivoting toward mechanical artistry and understated proportions. Rose gold perpetual calendars from the 1990s and early 2000s combine hand-finished movements with enduring wearability, driving record hammer prices across Geneva and London.'
    },
    {
      id: 'art-3',
      category: 'Jewelry',
      title: 'Understanding Unheated Ceylon Sapphires & Lab Provenance',
      excerpt: 'How origin reports from GIA and Gubelin can dramatically shape long-term value for heirloom gemstone buyers.',
      date: 'November 27, 2026',
      readTime: '5 min read',
      author: 'Camille Moreau',
      image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=900&q=80',
      content: 'Natural unheated sapphires exhibiting velvety cornflower blue saturation remain among the rarest colored gemstones on the market. When evaluating a necklace or cocktail ring at auction, collectors should prioritize independent certification confirming both geographic origin and absence of thermal treatment.'
    },
    {
      id: 'art-4',
      category: 'Fine Art',
      title: 'Condition Reports Demystified: A First-Time Bidder’s Guide',
      excerpt: 'Learn how to interpret ultraviolet scans, craquelure notes, and lining histories before raising your paddle.',
      date: 'November 18, 2026',
      readTime: '5 min read',
      author: 'Arthur Pendelton',
      image: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=900&q=80',
      content: 'A great painting carries its history on its surface. Reviewing a specialist condition report helps buyers distinguish benign age patina from significant overpainting, ensuring informed bidding and long-term preservation.'
    },
    {
      id: 'art-5',
      category: 'Automobiles',
      title: 'Matching Numbers & Concours Dossiers: What Drives Value',
      excerpt: 'Documentation often adds six figures to the hammer result of a post-war European grand touring coupe.',
      date: 'November 8, 2026',
      readTime: '4 min read',
      author: 'Julian Vance',
      image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80',
      content: 'In the collector car arena, originality is paramount. Retaining factory build sheets, period service invoices, and verified engine-number matches protects provenance and appeals to discerning museum buyers.'
    },
    {
      id: 'art-6',
      category: 'Collectibles',
      title: 'Cellaring Rare Bordeaux Magnums for the Next Decade',
      excerpt: 'Why large-format bottles mature more gracefully and command premium demand at winter wine auctions.',
      date: 'October 29, 2026',
      readTime: '4 min read',
      author: 'Claire Kensington',
      image: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=900&q=80',
      content: 'With twice the volume but the same cork surface area as a standard bottle, magnums age slower and retain vibrant aromatic complexity decades longer — making them prized centerpieces for both cellars and auction rooms.'
    }
  ];

  // 12. IMAGE PRESETS for Seller Dashboard
  const IMAGE_PRESETS = [
    'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1544531586-fde5298cdd40?auto=format&fit=crop&w=900&q=80',
    'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=900&q=80'
  ];

  window.AuctionData = {
    FALLBACK_IMAGE,
    CATEGORIES,
    INITIAL_USERS,
    INITIAL_AUCTIONS,
    INITIAL_BIDS,
    INITIAL_WATCHLISTS,
    INITIAL_NOTIFICATIONS,
    INITIAL_PAYMENTS,
    UPCOMING_EVENTS,
    TESTIMONIALS,
    TEAM_MEMBERS,
    BLOG_ARTICLES,
    IMAGE_PRESETS
  };
})(window);
