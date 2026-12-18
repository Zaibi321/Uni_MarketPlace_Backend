<!doctype html>
<html lang="en">
  <head>
        <meta charset="utf-8" />
    <script>try{var t=localStorage.getItem('studentExchange.theme.v1');document.documentElement.dataset.theme=t==='light'||t==='dark'?t:(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light')}catch(e){document.documentElement.dataset.theme='light'}</script><meta name="csrf-token" content="{{ csrf_token() }}" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#f4f6f4" /><meta name="description" content="Manage your marketplace listings." />
    <title>My listings — Student Exchange</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
    @vite(['resources/css/app.css', 'resources/js/entries/market.js'])
  </head>
  <body>
    <a class="skip-link" href="#main">Skip to your listings</a>
    <header class="site-header"><div class="header-inner">
      <a class="wordmark" href="/" aria-label="Student Exchange home"><span class="wordmark-mark" aria-hidden="true"><svg viewBox="0 0 28 28"><path d="M14 2.75 25.25 14 14 25.25 2.75 14 14 2.75Z"/><path d="M9.2 14h9.6M14 9.2v9.6"/></svg></span><span>student<br /><b>exchange</b></span></a>
      <nav class="desktop-nav" aria-label="Main navigation"><a class="nav-link" href="/browse">Browse</a><a class="nav-link" href="/favorites">Favorites <span class="saved-count" data-saved-count>0</span></a><a class="nav-link is-current" href="/my-listings" aria-current="page">My listings</a><button class="theme-toggle" type="button" data-theme-toggle aria-label="Switch theme" aria-pressed="false"><span class="theme-icon" aria-hidden="true"></span><span class="theme-label">Theme</span></button></nav>
      <a class="button button-dark header-sell" href="/sell">Sell an item <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></a>
      <button class="mobile-menu" type="button" aria-label="Open navigation" aria-expanded="false" aria-controls="mobile-navigation" data-menu-toggle><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
    </div><nav class="mobile-nav" id="mobile-navigation" aria-label="Mobile navigation" data-mobile-nav hidden><a href="/browse">Browse listings</a><a href="/favorites">Favorites <span class="saved-count" data-saved-count>0</span></a><a href="/my-listings" aria-current="page">My listings</a><button class="theme-toggle" type="button" data-theme-toggle aria-label="Switch theme" aria-pressed="false"><span class="theme-icon" aria-hidden="true"></span><span class="theme-label">Theme</span></button><a class="mobile-sell" href="/sell">Sell an item <span aria-hidden="true">↗</span></a></nav></header>
    <main id="main" class="route-main" data-page="my-listings"></main>
    <footer class="site-footer"><a class="footer-wordmark" href="/">student exchange<span aria-hidden="true">↗</span></a><p>Your listings are stored by the marketplace API.</p><a href="#main" class="back-top">Back to top ↑</a></footer><div class="toast" role="status" aria-live="polite" data-toast></div>
    <dialog class="confirm-dialog" data-confirm-dialog aria-labelledby="confirm-title"><form method="dialog"><h2 id="confirm-title">Delete this listing?</h2><p>This listing will be removed from the marketplace database.</p><div class="confirm-actions"><button class="button button-light" value="cancel">Keep listing</button><button class="button button-danger" value="confirm" data-confirm-delete>Delete listing</button></div></form></dialog>
  </body>
</html>
