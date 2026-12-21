<<<<<<< HEAD
# AUCTION HOUSE — Luxury Online Auction Platform

A complete, responsive, frontend-only online auction house website inspired by Sotheby's and Christie's. Built with semantic HTML5, modern CSS3, Vanilla JavaScript, Font Awesome icons, Google Fonts, and persistent `localStorage`.

---

## Internship Project Details

| Field | Value |
| --- | --- |
| **Project Name** | Auction House Website (`AUCTION HOUSE`) |
| **Task ID** | `WD-AUC-003` |
| **Student Code** | `DAS-AUC-003` |
| **Domain** | Web Development – Auction Platform |
| **Company** | Data Alcott Systems |

---

## Key Features & Modules

1. **Home Page (`index.html`)** — Luxury hero section, featured auctions, popular categories, ending-soon showcase, upcoming auction events, client testimonials, newsletter subscription, and responsive footer.
2. **Auction Listing (`auctions.html`)** — Search by keyword/lot number, category filter, price range filter, premium-only toggle, sorting (Featured, Ending Soon, Highest/Lowest Bid), and Grid/List view switcher.
3. **Auction Details & Live Bidding (`auction-details.html`)** — Interactive image gallery, real-time countdown timer (Days/Hours/Minutes/Seconds), live bid validation against current bid + minimum increment, bid history tab, provenance specs, seller profile, watchlist toggle, and related lots.
4. **User Authentication (`login.html`, `register.html`)** — Form validation, Bidder/Seller role selection, simulated login/logout persisted via `localStorage`, and quick-fill demo accounts.
5. **Bidder Dashboard (`bidder-dashboard.html`)** — Active bids, won auctions, saved watchlist, full bid history, simulated payment history, and editable profile.
6. **Seller Dashboard (`seller-dashboard.html`)** — Add, edit, and delete auction listings; select curated images, paste URLs, or upload local images; set starting price, increment, and end date; track active and sold items.
7. **Register to Bid (`register-to-bid.html`)** — Dedicated bidder verification form with terms acceptance and instant simulated verification status.
8. **About Us (`about.html`)** — Brand introduction, company history timeline, mission, vision, core values, and specialist team.
9. **Contact Us (`contact.html`)** — Validated concierge contact form, global saleroom locations, phone/email details, and social media links.
10. **Journal / Blog (`blog.html`)** — Featured auction insight story, article cards, and interactive article reader modal.
11. **Global Features** — Dark/Light theme toggle saved in `localStorage`, notification bell with unread badges, toast feedback alerts, responsive mobile drawer, and automatic auction-end status updates.

---

## Demo Accounts

- **Bidder:** `bidder@auctionhouse.com` / `Password123`
- **Seller:** `seller@auctionhouse.com` / `Password123`

*(You can also register a brand-new Bidder or Seller account at `register.html`.)*

---

## Technologies Used

- **HTML5** — Semantic multi-page structure
- **CSS3** — Custom properties (design tokens), Flexbox, CSS Grid, Dark/Light themes, responsive media queries
- **Vanilla JavaScript (ES6+)** — Modular client-side state, bidding engine, filtering, timers, and dashboards
- **LocalStorage** — Persistent frontend storage for auctions, users, bids, watchlists, notifications, theme, payments, newsletter, and contact inquiries
- **Font Awesome 6.5.1** — Icons
- **Google Fonts** — *Playfair Display* & *Plus Jakarta Sans*

---

## Project Structure

```text
auction-house/
├── index.html
├── auctions.html
├── auction-details.html
├── login.html
├── register.html
├── bidder-dashboard.html
├── seller-dashboard.html
├── register-to-bid.html
├── about.html
├── contact.html
├── blog.html
├── css/
│   ├── style.css
│   ├── responsive.css
│   └── dashboard.css
├── js/
│   ├── data.js
│   ├── storage.js
│   ├── main.js
│   ├── auctions.js
│   ├── bidding.js
│   ├── auth.js
│   └── dashboard.js
├── assets/
│   ├── images/
│   └── icons/
│       └── favicon.svg
└── README.md
```

---

## How to Run Locally

1. Open the `auction-house/` folder in VS Code or any code editor.
2. Double-click `index.html` to open directly in your browser, **or** serve it with a local static server:
   ```bash
   # Using Python
   python -m http.server 8000
   ```
   Then visit `http://localhost:8000` in your browser.
3. No backend, database, or build step is required.
=======
# Auction-website-intenship
>>>>>>> 8958c6304a43e6277d3ac5cbb2c88b1cd21eb650
