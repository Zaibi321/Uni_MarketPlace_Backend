(() => {
  'use strict';

  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const money = (value) => `PKR ${Number(value || 0).toLocaleString('en-PK')}`;
  const categories = { Study: 'Study & books', Tech: 'Tech', Home: 'Home & living', Style: 'Style' };
  const store = window.ListingStore;
  const fallbackImage = store?.fallbackImage || '';
  const root = document.querySelector('[data-page]');
  const page = root?.dataset.page;
  const toast = document.querySelector('[data-toast]');
  let toastTimer;
  let pendingDelete = null;

  const currentUser = () => window.DemoAuth?.currentUser() || null;
  const isOwner = (item) => Boolean(currentUser() && item && String(item.ownerId) === String(currentUser().id));
  let saved = new Set(window.DemoAuth?.getFavorites(currentUser()?.id) || []);

  function notify(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 3200);
  }

  function imageFor(item) { return esc(item.image || fallbackImage); }

  function creditMarkup(item, withName) {
    if (!item.image) return '';
    if (String(item.image).startsWith('data:')) return `<span class="listing-credit">${isOwner(item) ? 'Your photo' : 'Seller photo'}</span>`;
    const label = withName && item.creditName ? `Photo by ${esc(item.creditName)}` : 'Photo';
    return `<a class="listing-credit" href="${esc(item.credit || 'https://unsplash.com/')}" target="_blank" rel="noreferrer">${label} ↗</a>`;
  }

  function listingCard(item) {
    const isSaved = saved.has(item.id);
    const sold = Boolean(item.sold);
    return `<article class="listing-card${sold ? ' is-sold' : ''}">
      <div class="listing-image"><a class="image-hit" href="/product?id=${encodeURIComponent(item.id)}" aria-label="View ${esc(item.title)}"><img src="${imageFor(item)}" alt="${esc(item.alt || `Photo for ${item.title}`)}" loading="lazy" decoding="async" /></a>
        ${sold ? '<span class="listing-condition sold-condition">Sold</span>' : `<span class="listing-condition">${esc(item.condition || 'Good condition')}</span>`}
        ${creditMarkup(item)}
        <button class="save-button${isSaved ? ' is-saved' : ''}" type="button" data-save="${esc(item.id)}" aria-label="${isSaved ? 'Remove' : 'Save'} ${esc(item.title)}" aria-pressed="${isSaved}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.4 5.4 0 0 0-7.6 0L12 5.8l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6l1.2 1.2L12 21l7.6-7.6 1.2-1.2a5.4 5.4 0 0 0 0-7.6Z"/></svg></button>
      </div><div class="listing-info"><p class="listing-category">${esc(categories[item.category] || item.category)}</p><a class="listing-title" href="/product?id=${encodeURIComponent(item.id)}">${esc(item.title)}</a><p class="listing-price">${money(item.price)}</p><p class="listing-meta"><span>${esc(item.seller || 'Student seller')}</span><span>${esc(item.posted || 'Recently added')}</span></p></div>
    </article>`;
  }

  function emptyState(title, body, link, label) {
    return `<section class="route-empty"><span class="empty-mark" aria-hidden="true">↗</span><h2>${title}</h2><p>${body}</p><a class="button button-dark" href="${link}">${label}<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></a></section>`;
  }

  function errorState(message) {
    root.innerHTML = `<div class="route-wrap">${emptyState('The marketplace is not responding.', esc(message || 'Please reload this page, or try again in a moment.'), '/browse', 'Try again')}</div>`;
  }

  function syncSaved(id) {
    const result = window.DemoAuth.toggleFavorite(id);
    saved = new Set(window.DemoAuth.getFavorites(currentUser()?.id));
    updateCounts();
    if (!result.ok) notify('Change saved for this visit. Browser storage is unavailable.');
    return saved.has(id);
  }

  function updateCounts() {
    document.querySelectorAll('[data-saved-count]').forEach((node) => { node.textContent = String(saved.size); });
  }

  function bindGrid() {
    root.addEventListener('click', (event) => {
      const button = event.target.closest('[data-save]');
      if (!button) return;
      const isSaved = syncSaved(button.dataset.save);
      notify(isSaved ? 'Saved to your account.' : 'Removed from your favorites.');
      if (page === 'favorites') renderFavorites(); else if (page === 'browse') filterBrowse();
    });
  }

  function renderBrowse() {
    const all = store.all();
    root.innerHTML = `<div class="route-wrap browse-route"><div class="route-heading"><div><h1>Browse good finds.</h1><p>Useful things, listed by students in the marketplace.</p></div><span class="demo-badge">${all.length} live ${all.length === 1 ? 'listing' : 'listings'}</span></div>
      <form class="route-search" role="search" data-browse-search><label class="visually-hidden" for="browse-query">Search listings</label><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7.5"/><path d="m16.5 16.5 4 4"/></svg><input id="browse-query" name="q" type="search" placeholder="Search items, category, or condition" autocomplete="off" /><button class="search-submit" type="submit">Search</button></form>
      <div class="browse-toolbar"><div class="filter-controls"><label><span>Category</span><select data-filter-category><option value="all">All categories</option><option value="Study">Study & books</option><option value="Tech">Tech</option><option value="Home">Home & living</option><option value="Style">Style</option></select></label><label><span>Price</span><select data-filter-price><option value="all">Any price</option><option value="under-5000">Up to PKR 5,000</option><option value="5000-10000">PKR 5,000–10,000</option><option value="over-10000">Over PKR 10,000</option></select></label></div><label class="sort-control"><span>Sort by</span><select data-sort><option value="recent">Recently added</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label></div>
      <div class="route-results-line"><p class="demo-note"><span aria-hidden="true">✳</span> Listings are stored by the marketplace</p><p class="route-count" data-count role="status" aria-live="polite"></p></div>
      <div class="listing-grid route-grid" data-grid></div><div data-empty hidden></div></div>`;
    const query = new URLSearchParams(location.search).get('q') || '';
    root.querySelector('#browse-query').value = query;
    root.querySelector('[data-browse-search]').addEventListener('submit', (event) => { event.preventDefault(); filterBrowse(); });
    root.querySelectorAll('[data-filter-category], [data-filter-price], [data-sort]').forEach((control) => control.addEventListener('change', filterBrowse));
    filterBrowse();
  }

  function filterBrowse() {
    const q = (root.querySelector('#browse-query')?.value || '').trim().toLocaleLowerCase();
    const category = root.querySelector('[data-filter-category]')?.value || 'all';
    const price = root.querySelector('[data-filter-price]')?.value || 'all';
    const sort = root.querySelector('[data-sort]')?.value || 'recent';
    const result = store.all().filter((item) => {
      const textMatch = !q || `${item.title} ${item.category} ${item.condition} ${item.seller || ''}`.toLocaleLowerCase().includes(q);
      const categoryMatch = category === 'all' || item.category === category;
      const priceMatch = price === 'all' || (price === 'under-5000' && item.price <= 5000) || (price === '5000-10000' && item.price > 5000 && item.price <= 10000) || (price === 'over-10000' && item.price > 10000);
      return textMatch && categoryMatch && priceMatch;
    });
    if (sort === 'price-low') result.sort((a, b) => a.price - b.price);
    else if (sort === 'price-high') result.sort((a, b) => b.price - a.price);
    else result.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    const grid = root.querySelector('[data-grid]');
    const empty = root.querySelector('[data-empty]');
    grid.innerHTML = result.map(listingCard).join('');
    grid.hidden = result.length === 0;
    root.querySelector('[data-count]').textContent = `${result.length} ${result.length === 1 ? 'listing' : 'listings'}`;
    empty.hidden = result.length > 0;
    const total = store.all().length;
    empty.innerHTML = result.length ? '' : (total
      ? emptyState('No finds match yet.', 'Try a different search or clear one of your filters.', '/browse', 'Clear filters')
      : emptyState('No listings yet.', 'Post the first item and it will appear here for everyone.', '/sell', 'Post an item'));
    if (total) {
      empty.querySelector('a')?.addEventListener('click', (event) => { event.preventDefault(); root.querySelector('#browse-query').value = ''; root.querySelector('[data-filter-category]').value = 'all'; root.querySelector('[data-filter-price]').value = 'all'; filterBrowse(); });
    }
  }

  function renderProduct() {
    const id = new URLSearchParams(location.search).get('id');
    const item = id ? store.find(id) : null;
    if (!item) {
      root.innerHTML = `<div class="route-wrap">${emptyState('This find has moved on.', 'The listing may have been removed by its owner or an administrator.', '/browse', 'Back to browse')}</div>`;
      return;
    }
    const owner = isOwner(item);
    const loggedIn = Boolean(currentUser());
    const savedItem = saved.has(item.id);
    const seller = owner ? 'You' : (item.seller || 'Student seller');
    const phone = item.phone_number ? String(item.phone_number) : '';
    const phoneBlock = phone
      ? (loggedIn
        ? `<p class="seller-phone"><span>Seller phone</span><strong data-phone-value hidden>${esc(phone)}</strong><span data-phone-placeholder>Hidden — click “Call seller” to show</span></p>`
        : `<p class="seller-phone"><span>Seller phone</span><a class="text-link" href="/login?return=${encodeURIComponent(`/product?id=${item.id}`)}">Login To See Phone No</a></p>`)
      : '';
    const callAction = (!owner && !item.sold && phone)
      ? (loggedIn
        ? `<button class="button button-dark" type="button" data-show-phone>Call seller<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 2h3l2 5-2.2 1.6a13 13 0 0 0 6.6 6.6L17 13l5 2v3a2 2 0 0 1-2 2A18 18 0 0 1 4 4a2 2 0 0 1 2-2Z"/></svg></button>`
        : `<a class="button button-dark" href="/login?return=${encodeURIComponent(`/product?id=${item.id}`)}">Login To See Phone No<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></a>`)
      : `<button class="button button-dark" type="button" disabled>${item.sold ? 'Marked as sold' : owner ? 'Your listing' : 'Phone not available'}</button>`;
    root.innerHTML = `<div class="route-wrap detail-route"><a class="back-link" href="/browse">← Back to browse</a><div class="product-layout"><div class="product-media"><img src="${imageFor(item)}" alt="${esc(item.alt || `Photo for ${item.title}`)}" loading="lazy" decoding="async" />${creditMarkup(item, true)}</div><section class="product-copy" aria-labelledby="product-title"><p class="listing-category">${esc(categories[item.category] || item.category)}</p><h1 id="product-title">${esc(item.title)}</h1><p class="product-price">${money(item.price)}</p><p class="product-condition"><span>${esc(item.condition || 'Good condition')}</span><span>${esc(item.posted || 'Recently added')}</span></p><div class="product-description"><h2>About this find</h2><p>${esc(item.description || 'No description was added for this listing.')}</p></div><div class="seller-panel"><span class="seller-avatar" aria-hidden="true">${owner ? 'Y' : esc(seller.charAt(0).toUpperCase())}</span><span><b>${esc(seller)}</b><small>${owner ? 'Your account listing' : 'Marketplace member'}</small></span></div>${phoneBlock}<div class="product-actions">${callAction}<button class="detail-save${savedItem ? ' is-saved' : ''}" type="button" data-product-save="${esc(item.id)}" aria-pressed="${savedItem}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.4 5.4 0 0 0-7.6 0L12 5.8l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6l1.2 1.2L12 21l7.6-7.6 1.2-1.2a5.4 5.4 0 0 0 0-7.6Z"/></svg>${savedItem ? 'Saved' : 'Save listing'}</button></div><p class="demo-footnote">${loggedIn ? "Use the seller's phone number to arrange the handover." : 'Log in to see the seller phone number and arrange the handover.'}</p>${owner ? `<p class="demo-footnote"><a class="text-link" href="/sell?id=${encodeURIComponent(item.id)}">Edit this listing</a></p>` : ''}</section></div></div>`;
    root.querySelector('[data-show-phone]')?.addEventListener('click', (event) => {
      const value = root.querySelector('[data-phone-value]');
      const hint = root.querySelector('[data-phone-placeholder]');
      if (value) value.hidden = false;
      if (hint) hint.hidden = true;
      event.currentTarget.textContent = phone;
      event.currentTarget.disabled = true;
    });
    root.querySelector('[data-product-save]')?.addEventListener('click', (event) => {
      const active = syncSaved(item.id);
      const button = event.currentTarget;
      button.classList.toggle('is-saved', active);
      button.setAttribute('aria-pressed', String(active));
      button.lastChild.textContent = active ? 'Saved' : 'Save listing';
      notify(active ? 'Saved to your account.' : 'Removed from your favorites.');
    });
  }

  function renderFavorites() {
    const favorites = store.all().filter((item) => saved.has(item.id));
    root.innerHTML = `<div class="route-wrap"><div class="route-heading"><div><h1>Your saved finds.</h1><p>Keep the useful things you want to come back to.</p></div><span class="route-count">${favorites.length} saved</span></div><p class="demo-note"><span aria-hidden="true">✳</span> Favorites are saved to this browser for your account</p><div class="listing-grid route-grid" data-grid ${favorites.length ? '' : 'hidden'}>${favorites.map(listingCard).join('')}</div><div data-empty ${favorites.length ? 'hidden' : ''}>${emptyState('Nothing saved just yet.', 'Tap the heart on a listing to keep it close by.', '/browse', 'Explore listings')}</div></div>`;
  }

  function renderSell() {
    const user = currentUser();
    const editId = new URLSearchParams(location.search).get('id');
    const existing = editId ? store.mine(user).find((item) => item.id === editId) : null;
    if (editId && !existing) {
      root.innerHTML = `<div class="route-wrap">${emptyState('Listing not found.', 'This listing does not belong to your account or has been removed.', '/my-listings', 'Go to my listings')}</div>`;
      return;
    }
    const defaultImage = existing?.image || fallbackImage;
    root.innerHTML = `<div class="route-wrap sell-route"><div class="route-heading"><div><h1>${existing ? 'Edit your listing.' : 'Pass something along.'}</h1><p>${existing ? 'Update the details below and save your changes.' : 'Add the details and post it to the marketplace.'}</p></div></div><form class="listing-form" data-listing-form novalidate><div class="form-main"><label class="field-label" for="listing-image">Item photo <span>Optional · up to 1 MB</span></label><label class="image-uploader" data-image-drop><input id="listing-image" name="image" type="file" accept="image/*" data-image-input /><span class="upload-symbol" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4"/></svg></span><span class="upload-copy"><b>Choose a photo</b><small>JPG, PNG, or WebP · up to 1 MB</small></span><img class="upload-preview" data-image-preview src="${esc(defaultImage)}" alt="Preview of selected listing photo" ${defaultImage ? '' : 'hidden'} /></label><p class="field-hint">The photo is saved with your listing.</p>
      <label class="field-label" for="listing-title">Listing title</label><input class="form-control" id="listing-title" name="title" maxlength="54" required aria-describedby="listing-form-error" placeholder="e.g. Adjustable study lamp" value="${esc(existing?.title || '')}" />
      <div class="form-split"><div><label class="field-label" for="listing-price">Price <span>PKR</span></label><div class="currency-input"><span>PKR</span><input class="form-control" id="listing-price" name="price" type="number" min="1" max="9999999" step="1" required aria-describedby="listing-form-error" placeholder="2,500" value="${existing ? esc(existing.price) : ''}" /></div></div><div><label class="field-label" for="listing-category">Category</label><select class="form-control" id="listing-category" name="category" required><option value="Study" ${existing?.category === 'Study' ? 'selected' : ''}>Study & books</option><option value="Tech" ${existing?.category === 'Tech' ? 'selected' : ''}>Tech</option><option value="Home" ${existing?.category === 'Home' ? 'selected' : ''}>Home & living</option><option value="Style" ${existing?.category === 'Style' ? 'selected' : ''}>Style</option></select></div></div>
      <label class="field-label" for="listing-condition">Condition</label><select class="form-control" id="listing-condition" name="condition"><option ${existing?.condition === 'Good condition' ? 'selected' : ''}>Good condition</option><option ${existing?.condition === 'Like new' ? 'selected' : ''}>Like new</option><option ${existing?.condition === 'Well loved' ? 'selected' : ''}>Well loved</option></select>
      <label class="field-label" for="listing-phone">Phone number <span>Required · shown to buyers</span></label><input class="form-control" id="listing-phone" name="phone_number" type="tel" maxlength="30" required aria-describedby="listing-form-error" placeholder="03xx-xxxxxxx" value="${esc(existing?.phone_number || '')}" />
      <label class="field-label" for="listing-description">Description</label><textarea class="form-control" id="listing-description" name="description" rows="5" maxlength="600" placeholder="Share useful details about the item and its condition.">${esc(existing?.description || '')}</textarea><div class="form-message" id="listing-form-error" data-form-message role="alert" hidden></div>
      <div class="form-actions"><a class="button button-light" href="/my-listings">Cancel</a><button class="button button-dark" type="submit">${existing ? 'Save changes' : 'Post listing'}<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></button></div><p class="demo-footnote">Your listing is stored in the marketplace.</p></div><aside class="form-aside"><h2>Make it easy to pass along.</h2><p>Clear details help someone decide whether this find is right for them.</p><ul><li>Use a specific title</li><li>Choose a fair price</li><li>Describe any wear honestly</li></ul></aside></form></div>`;
    const input = root.querySelector('[data-image-input]');
    const preview = root.querySelector('[data-image-preview]');
    const upload = root.querySelector('[data-image-drop]');
    let imageData = existing?.image || '';
    if (imageData) upload.classList.add('has-preview');
    input.addEventListener('change', () => {
      const file = input.files?.[0];
      if (!file) return;
      const message = root.querySelector('[data-form-message]');
      if (!file.type.startsWith('image/')) { message.textContent = 'Choose an image file.'; message.hidden = false; input.value = ''; return; }
      if (file.size > 1024 * 1024) { message.textContent = 'This image is larger than 1 MB. Choose a smaller file.'; message.hidden = false; input.value = ''; return; }
      const reader = new FileReader();
      reader.addEventListener('load', () => { imageData = String(reader.result); preview.src = imageData; preview.hidden = false; upload.classList.add('has-preview'); message.hidden = true; });
      reader.addEventListener('error', () => { message.textContent = 'The image preview could not be created. Try another file.'; message.hidden = false; });
      reader.readAsDataURL(file);
    });
    const form = root.querySelector('[data-listing-form]');
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const message = root.querySelector('[data-form-message]');
      const title = form.elements.title.value.trim();
      const price = Number(form.elements.price.value);
      const phone = form.elements.phone_number.value.trim();
      const description = form.elements.description.value.trim();
      if (!title || !Number.isFinite(price) || price < 1 || !phone) {
        message.textContent = 'Add a title, a price above zero, and a phone number to continue.'; message.hidden = false;
        const focusTarget = !title ? form.elements.title : !phone ? form.elements.phone_number : form.elements.price;
        focusTarget.focus(); return;
      }
      const submit = form.querySelector('button[type="submit"]');
      const original = submit.innerHTML;
      submit.disabled = true; submit.textContent = existing ? 'Saving…' : 'Posting…';
      message.hidden = true;
      try {
        const payload = {
          title,
          price,
          category: form.elements.category.value,
          condition: form.elements.condition.value,
          phone_number: phone,
          description: description || null,
          image: imageData || null,
          status: existing?.status || 'available',
        };
        const savedItem = existing ? await store.update(existing.id, payload) : await store.create(payload);
        notify(existing ? 'Your listing was updated.' : 'Your listing is on the board.');
        location.href = `/product?id=${encodeURIComponent(savedItem.id)}`;
      } catch (error) {
        submit.disabled = false; submit.innerHTML = original;
        message.textContent = error.message || 'That listing could not be saved. Please try again.';
        message.hidden = false;
      }
    });
  }

  function renderMyListings() {
    const user = currentUser();
    const mine = store.mine(user);
    root.innerHTML = `<div class="route-wrap"><div class="route-heading"><div><h1>Your listings.</h1><p>Manage listings posted by ${esc(user.name)}.</p></div><a class="button button-dark" href="/sell">Post an item <svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></a></div>${mine.length ? `<div class="management-list">${mine.map((item) => `<article class="management-row"><a class="management-image" href="/product?id=${encodeURIComponent(item.id)}"><img src="${imageFor(item)}" alt="${esc(item.alt || `Photo for ${item.title}`)}" loading="lazy" decoding="async" /></a><div class="management-main"><p class="listing-category">${esc(categories[item.category] || item.category)}</p><a href="/product?id=${encodeURIComponent(item.id)}" class="management-title">${esc(item.title)}</a><p>${money(item.price)} <span>·</span> ${esc(item.condition)}</p></div><span class="status-pill${item.sold ? ' is-sold' : ''}">${item.sold ? 'Sold' : 'Available'}</span><div class="management-actions"><a class="text-link" href="/sell?id=${encodeURIComponent(item.id)}">Edit</a><button class="text-link" type="button" data-sold="${esc(item.id)}">${item.sold ? 'Mark available' : 'Mark sold'}</button><button class="text-link delete-link" type="button" data-delete="${esc(item.id)}">Delete</button></div></article>`).join('')}</div>` : emptyState('Nothing listed yet.', 'Add an item and it will appear here for you to manage.', '/sell', 'Post an item')}<p class="management-note">Listings are stored by the marketplace and are visible to everyone.</p></div>`;
    root.querySelectorAll('[data-sold]').forEach((button) => button.addEventListener('click', async () => {
      const item = store.find(button.dataset.sold);
      if (!item) return;
      button.disabled = true;
      try {
        await store.update(item.id, { status: item.sold ? 'available' : 'sold' });
        notify(item.sold ? 'Listing marked available.' : 'Listing marked sold.');
        renderMyListings();
      } catch (error) {
        button.disabled = false;
        notify(error.message || 'Could not update this listing.');
      }
    }));
    root.querySelectorAll('[data-delete]').forEach((button) => button.addEventListener('click', () => {
      pendingDelete = button.dataset.delete;
      document.querySelector('[data-confirm-dialog]')?.showModal();
    }));
    const dialog = document.querySelector('[data-confirm-dialog]');
    if (dialog && !dialog.dataset.bound) {
      dialog.dataset.bound = 'true';
      dialog.querySelector('[data-confirm-delete]')?.addEventListener('click', () => dialog.close('delete'));
      dialog.addEventListener('close', async () => {
        if (dialog.returnValue !== 'delete' || !pendingDelete) return;
        const id = pendingDelete; pendingDelete = null;
        try {
          await store.remove(id);
          if (saved.delete(id)) {
            window.DemoAuth.saveFavorites([...saved], currentUser()?.id);
            updateCounts();
          }
          notify('Listing deleted.');
          renderMyListings();
        } catch (error) {
          notify(error.message || 'Could not delete this listing.');
        }
      });
    }
  }

  async function init() {
    const user = currentUser();
    if (!user && ['sell', 'favorites', 'my-listings'].includes(page)) return;
    const result = await store.load();
    if (!result.ok) { errorState(result.message); notify(result.message || 'Could not load listings.'); return; }
    if (page === 'browse') { renderBrowse(); bindGrid(); }
    if (page === 'product') renderProduct();
    if (page === 'sell') renderSell();
    if (page === 'favorites') { renderFavorites(); bindGrid(); }
    if (page === 'my-listings') renderMyListings();
    updateCounts();
    window.DemoAuth?.runResume();
  }

  document.querySelector('[data-menu-toggle]')?.addEventListener('click', (event) => {
    const button = event.currentTarget;
    const nav = document.querySelector('[data-mobile-nav]');
    const open = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!open)); nav.hidden = open;
  });
  document.querySelector('[data-mobile-nav]')?.addEventListener('click', (event) => {
    if (event.target.closest('a')) { document.querySelector('[data-mobile-nav]').hidden = true; document.querySelector('[data-menu-toggle]').setAttribute('aria-expanded', 'false'); }
  });

  init();
})();
