(() => {
  const KEYS = {
    session: 'studentExchange.apiToken.v1',
    favorites: 'studentExchange.favoritesByUser.v1',
    legacyFavorites: 'studentExchange.saved.v1',
    listings: 'studentExchange.listings.v1',
    intent: 'studentExchange.returnIntent.v1',
  };

  const read = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; }
    catch { return fallback; }
  };
  const write = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch { return false; }
  };
  const currentUser = () => window.Api?.getStoredUser() || null;
  const cleanPath = (path) => {
    try {
      const url = new URL(path || '/', location.href);
      if (url.origin !== location.origin) return pageUrl('index.html');
      let name = url.pathname.split('/').pop() || 'index.html';
      if (!name.includes('.')) name = name + '.html';
      if (url.pathname === '/' || name === 'index.html') return pageUrl('index.html') + url.search + url.hash;
      return pageUrl(name) + url.search + url.hash;
    } catch { return pageUrl('index.html'); }
  };
  const currentPath = () => `${location.pathname}${location.search}${location.hash}`;

  const pageUrl = (name) => {
    const map = {
      'index.html': '/',
      'browse.html': '/browse',
      'product.html': '/product',
      'sell.html': '/sell',
      'favorites.html': '/favorites',
      'my-listings.html': '/my-listings',
      'my-account.html': '/my-account',
      'login.html': '/login',
      'signup.html': '/signup',
      'admin.html': '/admin',
    };
    return map[name] || '/' + name.replace(/\.html$/, '');
  };
  const getFavorites = (accountId = currentUser()?.id) => {
    if (!accountId) return [];
    const map = read(KEYS.favorites, {});
    return Array.isArray(map[accountId]) ? map[accountId] : [];
  };
  const saveFavorites = (ids, accountId = currentUser()?.id) => {
    if (!accountId) return false;
    const map = read(KEYS.favorites, {});
    map[accountId] = [...new Set(ids)];
    return write(KEYS.favorites, map);
  };
  const toggleFavorite = (id) => {
    const favorites = new Set(getFavorites());
    if (favorites.has(id)) favorites.delete(id); else favorites.add(id);
    return { saved: favorites.has(id), ok: saveFavorites([...favorites]) };
  };
  const setIntent = (action, returnTo = currentPath()) => write(KEYS.intent, { action, returnTo: cleanPath(returnTo), createdAt: Date.now() });
  const takeIntent = () => {
    const intent = read(KEYS.intent, null);
    try { localStorage.removeItem(KEYS.intent); } catch { /* The intent still works for this visit. */ }
    return intent && Date.now() - intent.createdAt < 86400000 ? intent : null;
  };

  function migrateLegacyData(accountId) {
    const listings = read(KEYS.listings, []);
    let changed = false;
    listings.forEach((item) => {
      if (!item.ownerId) { item.ownerId = accountId; changed = true; }
    });
    if (changed) write(KEYS.listings, listings);
    const legacy = read(KEYS.legacyFavorites, []);
    const favorites = read(KEYS.favorites, {});
    if (Array.isArray(legacy) && legacy.length && !Object.keys(favorites).length) {
      favorites[accountId] = legacy;
      write(KEYS.favorites, favorites);
    }
  }

  async function requestRegistrationOtp({ name, email, password }) {
    if (!window.Api) return { ok: false, message: 'The login service is unavailable. Reload the page and try again.' };
    try {
      const payload = await window.Api.register({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        password_confirmation: password,
      });
      return {
        ok: true,
        email: payload?.data?.email || email.trim().toLowerCase(),
        message: payload?.message || '',
      };
    } catch (error) {
      return { ok: false, message: error.message || 'Could not send the verification code. Try again.' };
    }
  }

  async function verifyRegistrationOtp({ email, otp }) {
    if (!window.Api) return { ok: false, message: 'The login service is unavailable. Reload the page and try again.' };
    try {
      const user = await window.Api.verifyRegistration({ email, otp });
      migrateLegacyData(user.id);
      return { ok: true, user };
    } catch (error) {
      return { ok: false, message: error.message || 'Could not verify the code. Try again.' };
    }
  }

  async function resendRegistrationOtp(email) {
    if (!window.Api) return { ok: false, message: 'The login service is unavailable. Reload the page and try again.' };
    try {
      const payload = await window.Api.resendRegistrationOtp({ email });
      return { ok: true, message: payload?.message || 'A new verification code has been sent.' };
    } catch (error) {
      return { ok: false, message: error.message || 'Could not resend the code. Try again.' };
    }
  }

  async function signIn({ email, password }) {
    if (!window.Api) return { ok: false, message: 'The login service is unavailable. Reload the page and try again.' };
    try {
      const user = await window.Api.login({ email: email.trim().toLowerCase(), password });
      migrateLegacyData(user.id);
      return { ok: true, user };
    } catch (error) {
      return { ok: false, message: error.message || 'Could not log in. Try again.' };
    }
  }

  async function signOut() {
    try { await window.Api?.logout(); } catch (error) { /* Log out locally even if the server call fails. */ }
    window.Api?.clearSession();
    location.href = pageUrl('index.html') + '?notice=signed-out';
  }

  function finishSignIn() {
    const intent = takeIntent();
    try { sessionStorage.setItem('studentExchange.authNotice', `Signed in as ${currentUser()?.name || 'your account'}.`); } catch { /* Continue without the brief notice. */ }
    if (!intent) { location.href = pageUrl('my-account.html'); return; }
    if (intent.action === 'admin') {
      location.href = currentUser()?.role === 'admin' ? pageUrl('admin.html') : pageUrl('my-account.html');
      return;
    }
    const destination = new URL(intent.returnTo || 'index.html', location.href);
    if (intent.action.startsWith('favorite:')) destination.searchParams.set('resume', intent.action);
    else if (intent.action.startsWith('contact:')) destination.searchParams.set('resume', intent.action);
    else if (intent.action === 'sell') destination.searchParams.set('resume', 'sell');
    location.href = cleanPath(destination.href);
  }

  function ensurePrompt() {
    if (document.querySelector('[data-login-prompt]')) return;
    const dialog = document.createElement('dialog');
    dialog.className = 'confirm-dialog login-prompt';
    dialog.dataset.loginPrompt = '';
    dialog.setAttribute('aria-labelledby', 'login-prompt-title');
    dialog.innerHTML = `<button class="dialog-close" type="button" aria-label="Close sign-in prompt" data-prompt-close><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m18 6-12 12M6 6l12 12"/></svg></button><p class="listing-category">Your next step</p><h2 id="login-prompt-title">Log in to continue.</h2><p data-prompt-copy>Sign in to use this marketplace feature. Your browsing stays open to everyone.</p><div class="prompt-actions"><a class="button button-dark" href="${pageUrl('login.html')}" data-prompt-login>Log in</a><a class="button button-light" href="${pageUrl('signup.html')}" data-prompt-signup>Create an account</a></div><button class="text-link" type="button" data-prompt-close>Keep browsing</button><p class="demo-footnote">Uni MarketPlace account</p>`;
    document.body.append(dialog);
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog || event.target.closest('[data-prompt-close]')) dialog.close();
      const route = event.target.closest('[data-prompt-login], [data-prompt-signup]');
      if (route) {
        event.preventDefault();
        location.href = route.getAttribute('href');
      }
    });
    dialog.addEventListener('close', () => {
      const page = document.querySelector('[data-page]')?.dataset.page;
      if (!currentUser()) {
        try { localStorage.removeItem(KEYS.intent); } catch { /* Dismissal still works for this visit. */ }
        if (['favorites', 'my-listings', 'sell', 'admin'].includes(page)) location.href = pageUrl('index.html');
      }
    });
  }

  function requireLogin(action, returnTo = currentPath()) {
    if (currentUser()) return true;
    setIntent(action, returnTo);
    ensurePrompt();
    document.querySelector('[data-prompt-login]').href = pageUrl('login.html');
    document.querySelector('[data-prompt-signup]').href = pageUrl('signup.html');
    const copy = document.querySelector('[data-prompt-copy]');
    const title = document.querySelector('#login-prompt-title');
    const messages = {
      sell: 'Log in to post and manage a listing. We’ll return you to the sell form.',
      favorites: 'Log in to see favorites saved to your account.',
      'my-listings': 'Log in to manage listings created by your account.',
      admin: 'Log in with an administrator account to open the dashboard.',
    };
    let promptTitle = 'Log in to continue.';
    let promptMessage = messages[action];
    if (action.startsWith('favorite:')) { promptTitle = 'Log in to save this find.'; promptMessage = 'Sign in to add or remove this item from your account favorites. We’ll return you to this listing.'; }
    if (action.startsWith('contact:')) { promptTitle = 'Log in to contact the seller.'; promptMessage = 'Sign in to continue to the simulated seller contact step. No message is sent in this demo.'; }
    if (title) title.textContent = promptTitle;
    if (copy) copy.textContent = promptMessage || 'Log in to use this marketplace feature. We’ll return you to what you were doing.';
    const route = new URL(returnTo, location.href);
    const query = `?return=${encodeURIComponent(cleanPath(route.href))}`;
    document.querySelector('[data-prompt-login]').href = `${pageUrl('login.html')}${query}`;
    document.querySelector('[data-prompt-signup]').href = `${pageUrl('signup.html')}${query}`;
    document.querySelector('[data-login-prompt]').showModal();
    return false;
  }

  function syncAccountNavigation() {
    const user = currentUser();
    document.querySelectorAll('.desktop-nav, .mobile-nav').forEach((nav) => {
      let link = nav.querySelector('[data-account-link]');
      if (!link) {
        link = document.createElement('a');
        link.dataset.accountLink = '';
        link.className = nav.classList.contains('mobile-nav') ? 'nav-link mobile-account-link' : 'nav-link';
        nav.append(link);
      }
      link.href = user ? pageUrl('my-account.html') : pageUrl('login.html');
      link.textContent = user ? user.name.split(' ')[0] : 'Log in';

      // Keep only the profile/account link in the nav (avoids duplicate admin options).
      nav.querySelector('[data-admin-link]')?.remove();
    });
    document.querySelectorAll('[data-saved-count]').forEach((node) => { node.textContent = String(getFavorites().length); });
  }

  function showFormError(form, message) {
    const error = form.querySelector('[data-auth-error]');
    error.textContent = message;
    error.hidden = false;
    error.focus?.();
  }

  function setFormBusy(form, busy, label, button = form.querySelector('button[type="submit"]')) {
    if (!button) return;
    if (busy) {
      if (!button.dataset.originalLabel) button.dataset.originalLabel = button.innerHTML;
      button.disabled = true;
      button.textContent = label || 'Please wait…';
    } else {
      button.disabled = false;
      if (button.dataset.originalLabel) button.innerHTML = button.dataset.originalLabel;
    }
  }

  function bindAuthForms() {
    const login = document.querySelector('[data-login-form]');
    if (login) {
      const params = new URLSearchParams(location.search);
      const returnTo = params.get('return');
      if (returnTo && !read(KEYS.intent, null)) setIntent('return', returnTo);

      const setLoginMode = (mode) => {
        const admin = mode === 'admin';
        login.dataset.adminMode = admin ? 'true' : 'false';
        const error = login.querySelector('[data-auth-error]');
        if (error) { error.hidden = true; error.textContent = ''; }

        const introTitle = document.querySelector('.account-form-intro h1');
        const introCopy = document.querySelector('.account-form-intro p');
        const label = document.querySelector('[data-login-mode-label]');
        const toggle = document.querySelector('[data-login-mode-toggle]');
        if (introTitle) introTitle.textContent = admin ? 'Administrator sign in.' : 'Welcome back.';
        if (introCopy) introCopy.textContent = admin
          ? 'Log in with your administrator account to open the dashboard.'
          : 'Log in to pick up where you left off.';
        if (label) label.textContent = admin ? 'Using administrator login' : 'Administrator access';
        if (toggle) {
          toggle.innerHTML = admin
            ? 'Switch to normal login <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>'
            : 'Admin login <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>';
          toggle.setAttribute('aria-pressed', admin ? 'true' : 'false');
        }

        document.querySelectorAll('[data-normal-only]').forEach((node) => { node.hidden = admin; });

        if (admin) {
          setIntent('admin', pageUrl('admin.html'));
          login.elements.email?.focus();
        } else {
          const intent = read(KEYS.intent, null);
          if (intent?.action === 'admin') {
            try { localStorage.removeItem(KEYS.intent); } catch { /* ignore */ }
            const returnTo = new URLSearchParams(location.search).get('return');
            if (returnTo) setIntent('return', returnTo);
          }
        }
      };

      document.querySelector('[data-login-mode-toggle]')?.addEventListener('click', () => {
        setLoginMode(login.dataset.adminMode === 'true' ? 'normal' : 'admin');
      });

      document.querySelectorAll('[data-admin-login-link]').forEach((trigger) => {
        trigger.addEventListener('click', (event) => {
          event.preventDefault();
          setLoginMode('admin');
        });
      });

      login.addEventListener('submit', async (event) => {
        event.preventDefault();
        const email = login.elements.email.value.trim();
        const password = login.elements.password.value;
        if (!email || !password) {
          showFormError(login, 'Enter your email address and password.');
          return;
        }
        setFormBusy(login, true, 'Logging in…');
        const result = await signIn({ email, password });
        if (!result.ok) {
          setFormBusy(login, false);
          showFormError(login, result.message);
          return;
        }
        finishSignIn();
      });
    }

    const signup = document.querySelector('[data-signup-form]');
    if (signup) {
      const params = new URLSearchParams(location.search);
      const returnTo = params.get('return');
      if (returnTo && !read(KEYS.intent, null)) setIntent('return', returnTo);

      const details = signup.querySelector('[data-signup-details]');
      const initial = signup.querySelectorAll('[data-signup-initial]');
      const otpStep = signup.querySelector('[data-otp-step]');
      const otpInfo = signup.querySelector('[data-otp-info]');
      const otpButton = signup.querySelector('[data-verify-otp]');
      const resendButton = signup.querySelector('[data-resend-otp]');

      const clearError = () => {
        const error = signup.querySelector('[data-auth-error]');
        if (error) { error.textContent = ''; error.hidden = true; }
      };
      const showOtpStep = (email, message) => {
        if (details) details.hidden = true;
        initial.forEach((node) => { node.hidden = true; });
        if (otpStep) otpStep.hidden = false;
        signup.dataset.pendingEmail = email;
        if (otpInfo) otpInfo.textContent = message || `We sent a 4-digit code to ${email}.`;
        signup.elements.otp?.focus();
      };

      const handleVerifyOtp = async () => {
        clearError();
        const email = signup.dataset.pendingEmail;
        const otp = signup.elements.otp.value.trim();
        if (!email) { showFormError(signup, 'Start registration again to receive a new verification code.'); return; }
        if (!/^\d{4}$/.test(otp)) { showFormError(signup, 'Enter the 4-digit code from your email.'); signup.elements.otp.focus(); return; }
        setFormBusy(signup, true, 'Verifying…', otpButton);
        const result = await verifyRegistrationOtp({ email, otp });
        if (!result.ok) {
          setFormBusy(signup, false, '', otpButton);
          showFormError(signup, result.message);
          return;
        }
        finishSignIn();
      };

      signup.addEventListener('submit', async (event) => {
        event.preventDefault();
        clearError();
        // If OTP step is already shown, Enter should verify (not re-send a new code).
        if (signup.dataset.pendingEmail && otpStep && !otpStep.hidden) {
          await handleVerifyOtp();
          return;
        }
        const name = signup.elements.name.value.trim();
        const email = signup.elements.email.value.trim();
        const password = signup.elements.password.value;
        const confirm = signup.elements.confirm.value;
        if (name.length < 2) { showFormError(signup, 'Enter a name with at least two characters.'); signup.elements.name.focus(); return; }
        if (!signup.elements.email.checkValidity()) { showFormError(signup, 'Enter a valid email address.'); signup.elements.email.focus(); return; }
        if (!email.toLowerCase().endsWith('@numls.edu.pk')) { showFormError(signup, 'You don\'t belong to this university.'); signup.elements.email.focus(); return; }
        if (password.length < 8) { showFormError(signup, 'Choose a password with at least eight characters.'); signup.elements.password.focus(); return; }
        if (password !== confirm) { showFormError(signup, 'The passwords do not match. Check both fields and try again.'); signup.elements.confirm.focus(); return; }
        setFormBusy(signup, true, 'Sending code…');
        const result = await requestRegistrationOtp({ name, email, password });
        if (!result.ok) {
          setFormBusy(signup, false);
          showFormError(signup, result.message);
          return;
        }
        setFormBusy(signup, false);
        showOtpStep(result.email, result.message);
      });

      otpButton?.addEventListener('click', handleVerifyOtp);

      resendButton?.addEventListener('click', async () => {
        clearError();
        const email = signup.dataset.pendingEmail;
        if (!email) { showFormError(signup, 'Start registration again to receive a new verification code.'); return; }
        const original = resendButton.textContent;
        resendButton.disabled = true;
        resendButton.textContent = 'Sending…';
        const result = await resendRegistrationOtp(email);
        resendButton.disabled = false;
        resendButton.textContent = original;
        if (!result.ok) { showFormError(signup, result.message); return; }
        if (otpInfo) otpInfo.textContent = result.message;
        signup.elements.otp?.focus();
      });
    }

    document.querySelectorAll('[data-logout]').forEach((button) => {
      button.addEventListener('click', signOut);
    });
  }

  function bindStandaloneMenu() {
    if (!document.querySelector('[data-page="login"], [data-page="signup"], [data-page="my-account"]')) return;
    document.querySelector('[data-menu-toggle]')?.addEventListener('click', (event) => {
      const button = event.currentTarget;
      const nav = document.querySelector('[data-mobile-nav]');
      const open = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', String(!open));
      nav.hidden = open;
    });
  }

  function bindAccountGate() {
    document.addEventListener('click', (event) => {
      const target = event.target.closest('a, button');
      if (!target || currentUser()) return;
      const route = target.getAttribute('href') || '';
      const pageName = route.split('/').pop() || route;
      if (pageName.startsWith('favorites.html')) { event.preventDefault(); requireLogin('favorites', pageUrl('favorites.html')); return; }
      if (pageName.startsWith('my-listings.html')) { event.preventDefault(); requireLogin('my-listings', pageUrl('my-listings.html')); return; }
      if (pageName.startsWith('sell.html') || target.matches('[data-open-sell]')) {
        event.preventDefault(); requireLogin('sell', pageUrl('sell.html')); return;
      }
      if (target.matches('[data-save], [data-product-save], [data-save-item]')) {
        event.preventDefault(); event.stopImmediatePropagation();
        const id = target.dataset.save || target.dataset.productSave || target.dataset.saveItem;
        requireLogin(`favorite:${id}`, currentPath()); return;
      }
      if (target.matches('[data-contact], [data-message-seller]')) {
        event.preventDefault(); event.stopImmediatePropagation();
        const id = new URLSearchParams(location.search).get('id') || document.querySelector('[data-product-save]')?.dataset.productSave || document.querySelector('[data-item-detail] [data-save-item]')?.dataset.saveItem || 'camera-kit';
        requireLogin(`contact:${id}`, currentPath());
      }
    }, true);

    const page = document.querySelector('[data-page]')?.dataset.page;
    if (!currentUser() && page === 'favorites') requireLogin('favorites', pageUrl('favorites.html'));
    if (!currentUser() && page === 'my-listings') requireLogin('my-listings', pageUrl('my-listings.html'));
    if (!currentUser() && page === 'sell') requireLogin('sell', currentPath());
    if (!currentUser() && page === 'admin') requireLogin('admin', pageUrl('admin.html'));
  }

  function runResume() {
    const params = new URLSearchParams(location.search);
    const action = params.get('resume');
    if (!action || !currentUser()) return;
    params.delete('resume');
    const clean = `${location.pathname.split('/').pop()}${params.size ? `?${params}` : ''}${location.hash}`;
    history.replaceState({}, '', clean);
    if (action === 'sell') {
      document.querySelector('[data-open-sell]')?.click();
      document.querySelector('#listing-title, #item-title')?.focus();
      document.querySelector('[data-page="sell"]')?.scrollIntoView();
      return;
    }
    if (action.startsWith('favorite:')) {
      const id = action.slice('favorite:'.length);
      const button = document.querySelector(`[data-save="${CSS.escape(id)}"], [data-product-save="${CSS.escape(id)}"], [data-save-item="${CSS.escape(id)}"]`);
      if (button) button.click();
      return;
    }
    if (action.startsWith('contact:')) {
      let button = document.querySelector('[data-contact], [data-message-seller]');
      if (!button && window.openMarketplaceItem) {
        window.openMarketplaceItem(action.slice('contact:'.length));
        button = document.querySelector('[data-message-seller]');
      }
      button?.click();
    }
  }

  function announceSessionNotice() {
    let message = null;
    try {
      message = sessionStorage.getItem('studentExchange.authNotice');
      if (message) sessionStorage.removeItem('studentExchange.authNotice');
    } catch { /* The route remains usable without a toast. */ }
    const params = new URLSearchParams(location.search);
    if (params.get('notice') === 'signed-out') message = 'You are logged out.';
    if (!message) return;
    const toast = document.querySelector('[data-toast]');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.setTimeout(() => toast.classList.remove('is-visible'), 3600);
  }

  async function refreshSession() {
    if (!window.Api?.getStoredUser()) return;
    try {
      await window.Api.me();
      syncAccountNavigation();
    } catch (error) {
      if (error.status === 401) {
        window.Api.clearSession();
        syncAccountNavigation();
        const page = document.querySelector('[data-page]')?.dataset.page;
        if (['favorites', 'my-listings', 'sell', 'my-account', 'admin'].includes(page)) {
          setIntent(page === 'my-account' ? 'profile' : page, currentPath());
          location.href = pageUrl('login.html');
        }
      }
    }
  }

  window.DemoAuth = {
    currentUser, getFavorites, saveFavorites, toggleFavorite, requireLogin, runResume,
    isOwner: (listing) => Boolean(currentUser() && listing && String(listing.ownerId) === String(currentUser().id)),
    isAdmin: () => currentUser()?.role === 'admin',
  };

  window.addEventListener('storage', (event) => {
    if (event.key === KEYS.session || event.key === 'studentExchange.apiUser.v1') location.reload();
  });

  syncAccountNavigation();
  bindAuthForms();
  bindAccountGate();
  bindStandaloneMenu();
  announceSessionNotice();
  refreshSession();
  if (document.querySelector('[data-page="my-account"]')) {
    const user = currentUser();
    if (!user) { setIntent('profile', pageUrl('my-account.html')); location.href = pageUrl('login.html'); return; }
    const main = document.querySelector('[data-page="my-account"]');
    const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
    const initial = esc((user.name || 'U').trim().charAt(0).toUpperCase());
    const roleLabel = user.role === 'admin' ? 'Administrator' : 'Student member';
    main.innerHTML = `<div class="route-wrap account-route">
      <div class="profile-hero">
        <div class="profile-hero-banner" aria-hidden="true"></div>
        <div class="profile-hero-body">
          <div class="profile-mark profile-mark-lg" aria-hidden="true">${initial}</div>
          <div class="profile-copy">
            <p class="profile-role-badge${user.role === 'admin' ? ' is-admin' : ''}">${roleLabel}</p>
            <h1>${esc(user.name)}</h1>
            <p class="profile-email">${esc(user.email)}</p>
          </div>
        </div>
      </div>
      <div class="profile-cards">
        <div class="profile-card">
          <span class="profile-card-label">Account type</span>
          <strong>${roleLabel}</strong>
          <p>${user.role === 'admin' ? 'You can manage users and listings from the admin dashboard.' : 'You can post listings, save favorites, and contact sellers.'}</p>
        </div>
        <div class="profile-card">
          <span class="profile-card-label">Session</span>
          <strong>Active on this browser</strong>
          <p>Your account is managed securely by this marketplace.</p>
        </div>
      </div>
      <div class="profile-actions-panel">
        <h2 class="profile-section-title">Quick actions</h2>
        <div class="account-links">
          ${user.role === 'admin' ? '<a class="button button-dark account-action-btn" href="/admin">Admin dashboard <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></a>' : ''}
          <a class="button button-light account-action-btn" href="/my-listings">My listings <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></a>
          <a class="button button-light account-action-btn" href="/favorites">My favorites <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></a>
          <a class="button button-light account-action-btn" href="/sell">Post an item <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></a>
        </div>
      </div>
      <div class="profile-logout-row">
        <button class="button button-light account-logout-btn" type="button" data-logout>Log out</button>
      </div>
    </div>`;
    document.querySelector('[data-logout]')?.addEventListener('click', signOut);
  }
})();
