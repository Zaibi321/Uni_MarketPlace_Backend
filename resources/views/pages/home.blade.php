<!doctype html>
<html lang="en">
  <head>
        <meta charset="utf-8" />
    <script>try{var t=localStorage.getItem('studentExchange.theme.v1');document.documentElement.dataset.theme=t==='light'||t==='dark'?t:(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}catch(e){document.documentElement.dataset.theme='light'}</script>
    <meta name="csrf-token" content="{{ csrf_token() }}" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#f4f6f4" />
    <meta name="description" content="A student community marketplace for useful things looking for their next owner." />
    <title>Student Exchange — Good finds, passed on</title>
    
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
    @vite(['resources/css/app.css', 'resources/js/entries/home.js'])
    
    
    
  </head>
  <body>
    <a class="skip-link" href="#main">Skip to listings</a>
    <header class="site-header">
      <div class="header-inner">
        <a class="wordmark" href="#top" aria-label="Student Exchange home">
          <span class="wordmark-mark" aria-hidden="true"><svg viewBox="0 0 28 28"><path d="M14 2.75 25.25 14 14 25.25 2.75 14 14 2.75Z"/><path d="M9.2 14h9.6M14 9.2v9.6"/></svg></span>
          <span>student<br /><b>exchange</b></span>
        </a>
        <nav class="desktop-nav" aria-label="Main navigation">
          <a class="nav-link is-current" href="/browse">Browse</a>
          <a class="nav-link" href="#how-it-works">How it works</a>
          <a class="nav-link" href="/favorites">Favorites <span class="saved-count" data-saved-count>0</span></a>
          <a class="nav-link" href="/my-listings">My listings</a>
          <button class="theme-toggle" type="button" data-theme-toggle aria-label="Switch to dark theme" aria-pressed="false"><span class="theme-icon" aria-hidden="true"></span><span class="theme-label">Dark mode</span></button>
        </nav>
        <a class="button button-dark header-sell" href="/sell">
          <span>Sell an item</span><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
        </a>
        <button class="mobile-menu" type="button" aria-label="Open navigation" aria-expanded="false" aria-controls="mobile-navigation" data-menu-toggle>
          <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
        </button>
      </div>
      <nav class="mobile-nav" id="mobile-navigation" aria-label="Mobile navigation" data-mobile-nav hidden>
        <a href="/browse">Browse listings</a><a href="/favorites">Favorites <span class="saved-count" data-saved-count>0</span></a>
        <a href="/my-listings">My listings</a>
        <button class="theme-toggle" type="button" data-theme-toggle aria-label="Switch to dark theme" aria-pressed="false"><span class="theme-icon" aria-hidden="true"></span><span class="theme-label">Dark mode</span></button>
        <a class="mobile-sell" href="/sell">Sell an item <span aria-hidden="true">↗</span></a>
      </nav>
    </header>

    <main id="main">
      <section class="intro-band" id="top" aria-labelledby="page-title">
        <div class="intro-copy">
          <h1 id="page-title">Good finds,<br /><em>passed on.</em></h1>
          <p class="community-note"><span class="note-dot" aria-hidden="true"></span> A student-to-student marketplace</p>
          <p class="intro-description">Useful things deserve another chapter. Find your next favorite, or pass something along.</p>
          <form class="search-form" role="search" data-search-form>
            <svg class="icon search-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7.5"/><path d="m16.5 16.5 4 4"/></svg>
            <label class="visually-hidden" for="listing-search">Search listings</label>
            <input id="listing-search" name="q" type="search" placeholder="Try ‘desk lamp’ or ‘textbooks’" autocomplete="off" />
            <button class="search-submit" type="submit">Search <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></button>
          </form>
          <p class="search-hint">Search by item, category, or condition</p>
        </div>
        <aside class="featured-find" aria-label="Featured listing">
          <div class="featured-image image-frame">
            <button class="featured-photo" type="button" data-open-featured aria-label="View details for the featured listing">
              <img src="https://images.unsplash.com/photo-1701664368345-e3bec90acd53?auto=format&amp;fit=crop&amp;w=1000&amp;q=85" alt="Illustrative photo of a camera on a creative desk" fetchpriority="high" decoding="async" width="1000" height="750" />
              <span class="photo-label">A good find</span>
            </button>
            <a class="image-index" href="https://unsplash.com/photos/a-desk-with-a-monitor-keyboard-mouse-and-a-camera-kNqeQAtQafE" target="_blank" rel="noreferrer">PHOTO: SORA SAGANO ↗</a>
          </div>
          <div class="featured-caption">
            <div><h2>Creative desk kit, ready for a new project</h2><span class="caption-kicker">New today <i aria-hidden="true"></i> Sample photo</span><p>Good condition <span>·</span> Tech</p></div>
            <strong class="price">PKR 18,500</strong>
          </div>
          <span class="margin-note" aria-hidden="true">keep it<br />moving</span>
        </aside>
        <div class="intro-rule" aria-hidden="true"><span>Student to student</span><span>Good things, passed on</span></div>
      </section>

      <section class="browse-section" id="listings" aria-labelledby="listings-title">
        <div class="browse-heading">
          <div><h2 id="listings-title">Find your next <em>good thing.</em></h2><p class="browse-context">Useful things, making the rounds in a student community.</p></div>
          <div class="browse-tools"><label class="visually-hidden" for="filter-price">Filter by price</label><select id="filter-price" class="price-select" data-price-filter><option value="all">Any price</option><option value="under-5000">Up to PKR 5,000</option><option value="5000-10000">PKR 5,000–10,000</option><option value="over-10000">Over PKR 10,000</option></select><label class="visually-hidden" for="sort-listings">Sort listings</label><select id="sort-listings" class="sort-select" data-sort><option value="recent">Recently added</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select><a class="text-link desktop-see-all" href="#listing-grid">See all listings <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></a></div>
        </div>
        <div class="category-row" role="group" aria-label="Filter listings by category" data-categories>
          <button class="category-chip is-active" type="button" data-category="all" aria-pressed="true">Everything <span>08</span></button>
          <button class="category-chip" type="button" data-category="Study" aria-pressed="false">Study &amp; books</button>
          <button class="category-chip" type="button" data-category="Tech" aria-pressed="false">Tech</button>
          <button class="category-chip" type="button" data-category="Home" aria-pressed="false">Home &amp; living</button>
          <button class="category-chip" type="button" data-category="Style" aria-pressed="false">Style</button>
          <span class="listing-count" data-result-count role="status" aria-live="polite">0 listings</span>
        </div>
        <p class="demo-note"><span aria-hidden="true">✳</span> Listings are loaded from the marketplace API</p>
        <div class="listing-grid" id="listing-grid" data-listing-grid></div>
        <div class="empty-state" data-empty-state hidden>
          <span class="empty-mark" aria-hidden="true">?</span><h3>No listings found</h3><p>Try another search or clear the category filter.</p><button type="button" class="text-link" data-clear-filters>Show all listings <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></button>
        </div>
        <a class="text-link mobile-see-all" href="#listing-grid">See all listings <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></a>
      </section>

      <section class="pass-along" id="how-it-works" aria-labelledby="pass-title">
        <div class="pass-copy"><h2 id="pass-title">Your shelf could be<br /><em>someone else’s start.</em></h2><p>List what you no longer need, find a new owner, and keep useful things in circulation.</p><button class="button button-light" type="button" data-open-sell>Pass something along <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10"/></svg></button></div>
        <div class="pass-stamp" aria-hidden="true"><span>STUDENT</span><span>TO</span><span>STUDENT</span></div>
      </section>

      <section class="small-print" aria-label="Marketplace note"><span>Independent student community</span><span>Listings are stored by the marketplace API</span><span>Good things find another home.</span></section>
    </main>

    <footer class="site-footer"><a class="footer-wordmark" href="#top">student exchange<span>↗</span></a><p>Made for students, by the things they pass on.</p><a href="#top" class="back-top">Back to top ↑</a></footer>

    <dialog class="item-dialog" data-item-dialog aria-labelledby="item-dialog-title">
      <div class="item-detail" data-item-detail></div>
    </dialog>

    <dialog class="sell-dialog" data-sell-dialog aria-labelledby="sell-title">
      <form class="sell-form" data-sell-form>
        <button class="dialog-close" type="button" aria-label="Close form" data-close-dialog><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m18 6-12 12M6 6l12 12"/></svg></button>
        <h2 id="sell-title">List something useful.</h2><p class="dialog-intro">Add a listing to the marketplace. It will be stored in the database and visible to everyone.</p>
        <label for="item-title">What are you selling?</label><input id="item-title" name="title" required maxlength="54" placeholder="e.g. Desk lamp" />
        <div class="form-row"><div><label for="item-price">Price (PKR)</label><input id="item-price" name="price" type="number" min="1" max="9999999" required placeholder="2500" /></div><div><label for="item-category">Category</label><select id="item-category" name="category"><option value="Study">Study &amp; books</option><option value="Tech">Tech</option><option value="Home">Home &amp; living</option><option value="Style">Style</option></select></div></div>
        <label for="item-condition">Condition</label><select id="item-condition" name="condition"><option>Good condition</option><option>Like new</option><option>Well loved</option></select>
        <p class="form-error" data-form-error role="alert" hidden>That listing could not be saved. Please try again.</p>
        <button class="button button-dark submit-listing" type="submit">Post listing <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></button>
        <p class="demo-footnote">An account is required · No payment is made.</p>
      </form>
    </dialog>

    <div class="toast" role="status" aria-live="polite" data-toast></div>
  </body>
</html>
