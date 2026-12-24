const sampleListings = window.MARKETPLACE_LISTINGS || [];
const fallbackImage = sampleListings[3]?.image || '';
const state = { query: '', category: 'all', price: 'all', savedOnly: false, sort: 'recent', toastTimer: null };
const signedInUser = window.DemoAuth?.currentUser() || null;
let savedIds = new Set(window.DemoAuth?.getFavorites(signedInUser?.id) || []);

const listingGrid = document.querySelector('[data-listing-grid]');
const searchInput = document.querySelector('#listing-search');
const sortSelect = document.querySelector('[data-sort]');
const priceSelect = document.querySelector('[data-price-filter]');
const listingCount = document.querySelector('[data-result-count]');
const emptyState = document.querySelector('[data-empty-state]');
const sellDialog = document.querySelector('[data-sell-dialog]');
const itemDialog = document.querySelector('[data-item-dialog]');
const itemDetail = document.querySelector('[data-item-detail]');
const sellForm = document.querySelector('[data-sell-form]');
const formError = document.querySelector('[data-form-error]');
const toast = document.querySelector('[data-toast]');

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

function formatPrice(value) {
  return `PKR ${Number(value).toLocaleString('en-PK')}`;
}

function getListings() {
  return window.ListingStore ? window.ListingStore.all() : [];
}

function getVisibleListings() {
  const query = state.query.trim().toLocaleLowerCase();
  const matches = getListings().filter((item) => {
    const categoryMatch = state.category === 'all' || item.category === state.category;
    const savedMatch = !state.savedOnly || savedIds.has(item.id);
    const queryMatch = !query || `${item.title} ${item.category} ${item.condition}`.toLocaleLowerCase().includes(query);
    const priceMatch = state.price === 'all'
      || (state.price === 'under-5000' && item.price <= 5000)
      || (state.price === '5000-10000' && item.price > 5000 && item.price <= 10000)
      || (state.price === 'over-10000' && item.price > 10000);
    return categoryMatch && savedMatch && queryMatch && priceMatch;
  });

  if (state.sort === 'price-low') return matches.sort((a, b) => a.price - b.price);
  if (state.sort === 'price-high') return matches.sort((a, b) => b.price - a.price);
  return matches.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

function iconHeart() {
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.4 5.4 0 0 0-7.6 0L12 5.8l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6l1.2 1.2L12 21l7.6-7.6 1.2-1.2a5.4 5.4 0 0 0 0-7.6Z"/></svg>';
}

function listingMarkup(item) {
  const isSaved = savedIds.has(item.id);
  const title = escapeHtml(item.title);
  const photoAlt = escapeHtml(item.alt || `Photo for ${item.title}`);
  const categoryName = window.ListingStore?.categories[item.category] || item.category;
  const condition = escapeHtml(item.condition);
  const posted = escapeHtml(item.posted || 'Recently added');
  const creditName = escapeHtml(item.creditName || 'Unsplash contributor');
  const image = escapeHtml(item.image || fallbackImage);
  const credit = escapeHtml(item.credit || 'https://unsplash.com/');

  return `<article class="listing-card">
    <div class="listing-image">
      <button class="image-hit" type="button" data-open-item="${escapeHtml(item.id)}" aria-label="View details: ${title}">
        <img src="${image}" alt="${photoAlt}" loading="lazy" decoding="async" />
      </button>
      <span class="listing-condition">${condition}</span>
      <a class="listing-credit" href="${credit}" target="_blank" rel="noreferrer" aria-label="Photo by ${creditName}">Photo ↗</a>
      <button class="save-button${isSaved ? ' is-saved' : ''}" type="button" data-save-item="${escapeHtml(item.id)}" aria-label="${isSaved ? 'Remove' : 'Save'} ${title}" aria-pressed="${isSaved}">${iconHeart()}</button>
    </div>
    <div class="listing-info">
      <p class="listing-category">${escapeHtml(categoryName)}</p>
      <button class="listing-title title-button" type="button" data-open-item="${escapeHtml(item.id)}">${title}</button>
      <p class="listing-price">${formatPrice(item.price)}</p>
      <p class="listing-meta"><span>${escapeHtml(item.seller || 'Student seller')}</span><span>${posted}</span></p>
    </div>
  </article>`;
}

function renderListings() {
  const listings = getVisibleListings();
  listingGrid.innerHTML = listings.map((item) => listingMarkup(item)).join('');
  listingGrid.hidden = listings.length === 0;
  emptyState.hidden = listings.length !== 0;
  const total = getListings().length;
  listingCount.textContent = `${listings.length} ${listings.length === 1 ? 'listing' : 'listings'}`;
  const everythingCount = document.querySelector('[data-category="all"] span');
  if (everythingCount) everythingCount.textContent = String(total).padStart(2, '0');
  document.querySelectorAll('[data-saved-count]').forEach((element) => {
    element.textContent = String(savedIds.size);
  });
  const heading = document.querySelector('#listings-title');
  heading.innerHTML = state.savedOnly ? 'Your <em>saved finds.</em>' : 'Find your next <em>good thing.</em>';
  emptyState.querySelector('h3').textContent = state.savedOnly ? 'Nothing saved yet' : (total ? 'No listings found' : 'No listings yet');
  emptyState.querySelector('p').textContent = state.savedOnly
    ? 'Tap a heart on any listing to keep it here.'
    : (total ? 'Try another search or clear the category filter.' : 'Post the first item and it will appear on the board.');
  document.querySelectorAll('[data-open-saved]').forEach((button) => {
    button.setAttribute('aria-pressed', String(state.savedOnly));
  });
}

function renderFeatured() {
  const first = getListings()[0];
  const photo = document.querySelector('[data-open-featured]');
  const image = photo?.querySelector('img');
  const title = document.querySelector('.featured-caption h2');
  const kicker = document.querySelector('.featured-caption .caption-kicker');
  const meta = document.querySelector('.featured-caption p');
  const price = document.querySelector('.featured-caption .price');
  const credit = document.querySelector('.image-index');
  if (!first) {
    if (title) title.textContent = 'No listings yet';
    if (kicker) kicker.innerHTML = 'Be the first <i aria-hidden="true"></i> Post an item';
    if (meta) meta.textContent = 'Use the sell button to add something useful.';
    if (price) price.textContent = '';
    return;
  }
  if (image) {
    image.src = first.image || fallbackImage;
    image.alt = first.alt || `Photo for ${first.title}`;
  }
  if (photo) photo.setAttribute('aria-label', `View details for ${first.title}`);
  if (title) title.textContent = first.title;
  if (kicker) kicker.innerHTML = `${escapeHtml(first.posted || 'Recently added')} <i aria-hidden="true"></i> ${escapeHtml(window.ListingStore?.categories[first.category] || first.category)}`;
  if (meta) meta.textContent = first.condition || 'Good condition';
  if (price) price.textContent = formatPrice(first.price);
  if (credit) {
    if (String(first.image || '').startsWith('data:')) {
      credit.removeAttribute('href');
      credit.textContent = 'PHOTO: LISTING OWNER';
    } else {
      credit.href = first.credit || 'https://unsplash.com/';
      credit.textContent = 'PHOTO: UNSPLASH ↗';
    }
  }
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(state.toastTimer);
  state.toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 3000);
}

function toggleSaved(id) {
  const result = window.DemoAuth.toggleFavorite(id);
  savedIds = new Set(window.DemoAuth.getFavorites());
  showToast(result.saved ? 'Saved to your account.' : 'Removed from your favorites.');
  if (!result.ok) showToast('Saved for this visit. Browser storage is unavailable.');
  renderListings();
  if (itemDialog.open) openItem(id);
}

function openItem(id) {
  const item = getListings().find((candidate) => candidate.id === String(id));
  if (!item) return;
  const categoryName = window.ListingStore?.categories[item.category] || item.category;
  const image = escapeHtml(item.image || fallbackImage);
  const title = escapeHtml(item.title);
  const credit = escapeHtml(item.credit || 'https://unsplash.com/');
  const owner = window.DemoAuth?.isOwner(item);
  const loggedIn = Boolean(window.DemoAuth?.currentUser());
  const creditHtml = String(item.image || '').startsWith('data:')
    ? `<span class="listing-credit">${owner ? 'Your photo' : 'Seller photo'}</span>`
    : `<a class="listing-credit" href="${credit}" target="_blank" rel="noreferrer">Photo ↗</a>`;
  const seller = owner ? 'You' : (item.seller || 'Student seller');
  const sellerInitial = escapeHtml(seller.trim().charAt(0).toUpperCase() || 'S');
  const phone = item.phone_number ? String(item.phone_number) : '';
  const phoneBlock = phone
    ? (loggedIn
      ? `<p class="seller-phone"><span>Seller phone</span><strong data-phone-value hidden>${escapeHtml(phone)}</strong><span data-phone-placeholder>Hidden — click “Call seller” to show</span></p>`
      : `<p class="seller-phone"><span>Seller phone</span><a class="text-link" href="/login?return=${encodeURIComponent(`/product?id=${item.id}`)}">Login To See Phone No</a></p>`)
    : '';
  const callAction = (!owner && !item.sold && phone)
    ? (loggedIn
      ? `<button class="button button-dark" type="button" data-show-phone>Call seller <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 2h3l2 5-2.2 1.6a13 13 0 0 0 6.6 6.6L17 13l5 2v3a2 2 0 0 1-2 2A18 18 0 0 1 4 4a2 2 0 0 1 2-2Z"/></svg></button>`
      : `<a class="button button-dark" href="/login?return=${encodeURIComponent(`/product?id=${item.id}`)}">Login To See Phone No <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></a>`)
    : `<button class="button button-dark" type="button" disabled>${owner ? 'Your listing' : item.sold ? 'Marked as sold' : 'Phone not available'}</button>`;
  itemDetail.innerHTML = `<button class="dialog-close" type="button" aria-label="Close item details" data-close-dialog><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m18 6-12 12M6 6l12 12"/></svg></button>
    <div class="detail-image"><img src="${image}" alt="${escapeHtml(item.alt || `Photo for ${item.title}`)}" />${creditHtml}</div>
    <div class="detail-copy"><div class="detail-title-row"><div><h2 id="item-dialog-title">${title}</h2><p class="detail-category">${escapeHtml(categoryName)} <span>·</span> ${owner ? 'Your listing' : 'Marketplace listing'}</p></div><strong>${formatPrice(item.price)}</strong></div>
    <p class="detail-condition">${escapeHtml(item.condition)} <span>·</span> ${escapeHtml(item.posted || 'Just added')}</p>
    <p class="detail-description">${escapeHtml(item.description || 'No description added yet.')}</p>
    <div class="seller-note"><span class="seller-avatar" aria-hidden="true">${sellerInitial}</span><span><b>${escapeHtml(seller)}</b><small>${owner ? 'Your account listing' : 'Marketplace member'}</small></span></div>
    ${phoneBlock}
    <div class="detail-actions">${callAction}<button class="detail-save${savedIds.has(item.id) ? ' is-saved' : ''}" type="button" data-save-item="${escapeHtml(item.id)}" aria-pressed="${savedIds.has(item.id)}">${iconHeart()} ${savedIds.has(item.id) ? 'Saved' : 'Save listing'}</button></div>
    <p class="demo-footnote">${loggedIn ? "Use the seller's phone number to arrange the handover." : 'Log in to see the seller phone number and arrange the handover.'}</p></div>`;
  itemDetail.querySelector('[data-show-phone]')?.addEventListener('click', (event) => {
    const value = itemDetail.querySelector('[data-phone-value]');
    const hint = itemDetail.querySelector('[data-phone-placeholder]');
    if (value) value.hidden = false;
    if (hint) hint.hidden = true;
    event.currentTarget.textContent = phone;
    event.currentTarget.disabled = true;
  });
  if (!itemDialog.open) itemDialog.showModal();
}
window.openMarketplaceItem = openItem;

function openSellDialog() {
  if (!window.DemoAuth?.currentUser()) {
    window.DemoAuth?.requireLogin('sell', window.location.pathname);
    return;
  }
  formError.hidden = true;
  if (!sellDialog.open) sellDialog.showModal();
  window.setTimeout(() => document.querySelector('#item-title')?.focus(), 30);
}

document.querySelectorAll('[data-open-sell]').forEach((button) => button.addEventListener('click', openSellDialog));
document.querySelector('[data-open-featured]').addEventListener('click', () => {
  const first = getListings()[0];
  if (first) openItem(first.id);
  else showToast('No listings yet. Post the first one.');
});
document.querySelectorAll('[data-open-saved]').forEach((button) => button.addEventListener('click', () => {
  state.savedOnly = !state.savedOnly;
  state.category = 'all';
  state.query = '';
  searchInput.value = '';
  state.price = 'all';
  priceSelect.value = 'all';
  document.querySelectorAll('[data-category]').forEach((chip) => {
    const active = chip.dataset.category === 'all';
    chip.classList.toggle('is-active', active);
    chip.setAttribute('aria-pressed', String(active));
  });
  renderListings();
  document.querySelector('#listings').scrollIntoView({ behavior: 'smooth' });
  document.querySelector('[data-mobile-nav]').hidden = true;
  document.querySelector('[data-menu-toggle]').setAttribute('aria-expanded', 'false');
}));

document.querySelectorAll('.desktop-nav a, .mobile-nav a').forEach((link) => link.addEventListener('click', (event) => {
  if (link.getAttribute('href') === '#listings') {
    state.savedOnly = false;
    renderListings();
  }
  document.querySelector('[data-mobile-nav]').hidden = true;
  document.querySelector('[data-menu-toggle]').setAttribute('aria-expanded', 'false');
  if (link.getAttribute('href') === '#listings') event.preventDefault(), document.querySelector('#listings').scrollIntoView({ behavior: 'smooth' });
}));

document.querySelector('[data-menu-toggle]').addEventListener('click', (event) => {
  const button = event.currentTarget;
  const mobileNav = document.querySelector('[data-mobile-nav]');
  const isOpen = button.getAttribute('aria-expanded') === 'true';
  button.setAttribute('aria-expanded', String(!isOpen));
  mobileNav.hidden = isOpen;
});

document.querySelector('[data-search-form]').addEventListener('submit', (event) => {
  event.preventDefault();
  state.query = searchInput.value;
  state.savedOnly = false;
  renderListings();
  document.querySelector('#listings').scrollIntoView({ behavior: 'smooth' });
});
searchInput.addEventListener('input', () => {
  state.query = searchInput.value;
  state.savedOnly = false;
  renderListings();
});

document.querySelectorAll('[data-category]').forEach((button) => button.addEventListener('click', () => {
  state.category = button.dataset.category;
  state.savedOnly = false;
  document.querySelectorAll('[data-category]').forEach((chip) => {
    const active = chip === button;
    chip.classList.toggle('is-active', active);
    chip.setAttribute('aria-pressed', String(active));
  });
  renderListings();
}));

sortSelect.addEventListener('change', () => {
  state.sort = sortSelect.value;
  renderListings();
});
priceSelect.addEventListener('change', () => {
  state.price = priceSelect.value;
  state.savedOnly = false;
  renderListings();
});

listingGrid.addEventListener('click', (event) => {
  const saveButton = event.target.closest('[data-save-item]');
  if (saveButton) {
    toggleSaved(saveButton.dataset.saveItem);
    return;
  }
  const itemButton = event.target.closest('[data-open-item]');
  if (itemButton) openItem(itemButton.dataset.openItem);
});

document.querySelector('[data-clear-filters]').addEventListener('click', () => {
  state.query = '';
  state.category = 'all';
  state.savedOnly = false;
  searchInput.value = '';
  state.price = 'all';
  priceSelect.value = 'all';
  document.querySelectorAll('[data-category]').forEach((chip) => {
    const active = chip.dataset.category === 'all';
    chip.classList.toggle('is-active', active);
    chip.setAttribute('aria-pressed', String(active));
  });
  renderListings();
});

document.querySelectorAll('dialog').forEach((dialog) => {
  dialog.addEventListener('click', (event) => {
    if (event.target.closest('[data-close-dialog]')) dialog.close();
    if (event.target === dialog) dialog.close();
    if (event.target.closest('[data-message-seller]')) {
      showToast('Seller contact is simulated in this demo.');
      dialog.close();
    }
    const saveButton = event.target.closest('[data-save-item]');
    if (saveButton) toggleSaved(saveButton.dataset.saveItem);
  });
});

sellForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!sellForm.reportValidity()) return;
  formError.hidden = true;
  const values = new FormData(sellForm);
  const title = String(values.get('title') || '').trim();
  const price = Number(values.get('price'));
  if (!title || !Number.isFinite(price) || price < 1) {
    formError.textContent = 'Add a title and a price above zero to continue.';
    formError.hidden = false;
    return;
  }
  const user = window.DemoAuth?.currentUser();
  if (!user) {
    sellDialog.close();
    window.DemoAuth?.requireLogin('sell', window.location.pathname);
    return;
  }
  const submit = sellForm.querySelector('button[type="submit"]');
  const original = submit.innerHTML;
  submit.disabled = true;
  submit.textContent = 'Posting…';
  try {
    const created = await window.ListingStore.create({
      title,
      price,
      category: String(values.get('category')),
      condition: String(values.get('condition')),
      description: 'A listing posted from the Student Exchange homepage.',
      image: fallbackImage,
      status: 'available',
    });
    sellForm.reset();
    sellDialog.close();
    state.category = 'all';
    state.savedOnly = false;
    state.query = '';
    searchInput.value = '';
    state.price = 'all';
    priceSelect.value = 'all';
    document.querySelectorAll('[data-category]').forEach((chip) => {
      const active = chip.dataset.category === 'all';
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-pressed', String(active));
    });
    renderListings();
    renderFeatured();
    showToast('Your listing is on the board.');
    document.querySelector('#listings').scrollIntoView({ behavior: 'smooth' });
    if (created) openItem(created.id);
  } catch (error) {
    formError.textContent = error.message || 'That listing could not be saved. Please try again.';
    formError.hidden = false;
  } finally {
    submit.disabled = false;
    submit.innerHTML = original;
  }
});

async function init() {
  const result = await window.ListingStore.load();
  if (!result.ok) showToast(result.message || 'Could not load listings.');
  renderListings();
  renderFeatured();
  window.DemoAuth?.runResume();
}

init();
