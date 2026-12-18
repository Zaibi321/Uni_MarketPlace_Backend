<!doctype html>
<html lang="en">
  <head>
        <meta charset="utf-8" />
    <script>try{var t=localStorage.getItem('studentExchange.theme.v1');document.documentElement.dataset.theme=t==='light'||t==='dark'?t:(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}catch(e){document.documentElement.dataset.theme='light'}</script><meta name="csrf-token" content="{{ csrf_token() }}" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#f4f6f4" /><meta name="description" content="Administrator dashboard for Uni MarketPlace users and listings." />
    <title>Admin — Student Exchange</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
    @vite(['resources/css/app.css', 'resources/js/entries/admin.js'])
  </head>
  <body>
    <a class="skip-link" href="#main">Skip to the dashboard</a>
    <header class="site-header"><div class="header-inner">
      <a class="wordmark" href="/" aria-label="Student Exchange home"><span class="wordmark-mark" aria-hidden="true"><svg viewBox="0 0 28 28"><path d="M14 2.75 25.25 14 14 25.25 2.75 14 14 2.75Z"/><path d="M9.2 14h9.6M14 9.2v9.6"/></svg></span><span>student<br /><b>exchange</b></span></a>
      <nav class="desktop-nav" aria-label="Main navigation"><a class="nav-link" href="/browse">Browse</a><a class="nav-link" href="/favorites">Favorites <span class="saved-count" data-saved-count>0</span></a><a class="nav-link" href="/my-listings">My listings</a><a class="nav-link is-current" href="/admin" aria-current="page" data-admin-link>Admin</a><button class="theme-toggle" type="button" data-theme-toggle aria-label="Switch theme" aria-pressed="false"><span class="theme-icon" aria-hidden="true"></span><span class="theme-label">Theme</span></button></nav>
      <a class="button button-dark header-sell" href="/sell">Sell an item <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></a>
      <button class="mobile-menu" type="button" aria-label="Open navigation" aria-expanded="false" aria-controls="mobile-navigation" data-menu-toggle><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
    </div><nav class="mobile-nav" id="mobile-navigation" aria-label="Mobile navigation" data-mobile-nav hidden><a href="/browse">Browse listings</a><a href="/favorites">Favorites <span class="saved-count" data-saved-count>0</span></a><a href="/my-listings">My listings</a><a href="/admin" aria-current="page" data-admin-link>Admin</a><button class="theme-toggle" type="button" data-theme-toggle aria-label="Switch theme" aria-pressed="false"><span class="theme-icon" aria-hidden="true"></span><span class="theme-label">Theme</span></button><a class="mobile-sell" href="/sell">Sell an item <span aria-hidden="true">↗</span></a></nav></header>
    <main id="main" class="route-main" data-page="admin"></main>
    <footer class="site-footer"><a class="footer-wordmark" href="/">student exchange<span aria-hidden="true">↗</span></a><p>Administrator tools · Uni MarketPlace.</p><a href="#main" class="back-top">Back to top ↑</a></footer>
    <div class="toast" role="status" aria-live="polite" data-toast></div>

    <dialog class="confirm-dialog" data-confirm-dialog aria-labelledby="admin-confirm-title">
      <form method="dialog">
        <h2 id="admin-confirm-title" data-confirm-title>Delete this item?</h2>
        <p data-confirm-copy>This change cannot be undone.</p>
        <div class="confirm-actions"><button class="button button-light" value="cancel">Cancel</button><button class="button button-danger" value="confirm" data-confirm-accept>Delete</button></div>
      </form>
    </dialog>

    <dialog class="confirm-dialog admin-edit-dialog" data-edit-dialog aria-labelledby="admin-edit-title">
      <form data-edit-form novalidate>
        <button class="dialog-close" type="button" aria-label="Close edit form" data-edit-close><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m18 6-12 12M6 6l12 12"/></svg></button>
        <h2 id="admin-edit-title">Edit listing</h2>
        <p>Administrator changes are saved to the marketplace database.</p>
        <label class="field-label" for="admin-edit-title-field">Title</label>
        <input class="form-control" id="admin-edit-title-field" name="title" maxlength="255" required />
        <div class="form-split">
          <div><label class="field-label" for="admin-edit-price">Price <span>PKR</span></label><input class="form-control" id="admin-edit-price" name="price" type="number" min="0" step="1" required /></div>
          <div><label class="field-label" for="admin-edit-category">Category</label><select class="form-control" id="admin-edit-category" name="category" required><option value="Study">Study &amp; books</option><option value="Tech">Tech</option><option value="Home">Home &amp; living</option><option value="Style">Style</option></select></div>
        </div>
        <div class="form-split">
          <div><label class="field-label" for="admin-edit-condition">Condition</label><select class="form-control" id="admin-edit-condition" name="condition" required><option>Good condition</option><option>Like new</option><option>Well loved</option></select></div>
          <div><label class="field-label" for="admin-edit-status">Status</label><select class="form-control" id="admin-edit-status" name="status" required><option value="available">Available</option><option value="sold">Sold</option></select></div>
        </div>
        <label class="field-label" for="admin-edit-description">Description</label>
        <textarea class="form-control" id="admin-edit-description" name="description" rows="4" maxlength="2000"></textarea>
        <div class="form-message" data-edit-error role="alert" hidden></div>
        <div class="confirm-actions"><button class="button button-light" type="button" data-edit-close>Cancel</button><button class="button button-dark" type="submit">Save changes</button></div>
      </form>
    </dialog>
  </body>
</html>
