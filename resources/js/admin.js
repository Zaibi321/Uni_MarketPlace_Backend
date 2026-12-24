(function () {
  'use strict';

  const root = document.querySelector('[data-page="admin"]');
  if (!root) return;

  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const money = (value) => `PKR ${Number(value || 0).toLocaleString('en-PK')}`;
  const categories = { Study: 'Study & books', Tech: 'Tech', Home: 'Home & living', Style: 'Style' };
  const toast = document.querySelector('[data-toast]');
  const confirmDialog = document.querySelector('[data-confirm-dialog]');
  const editDialog = document.querySelector('[data-edit-dialog]');
  const editForm = document.querySelector('[data-edit-form]');
  const editError = document.querySelector('[data-edit-error]');
  let users = [];
  let pendingDelete = null;
  let editingId = null;
  let toastTimer;

  function notify(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 3400);
  }

  function dateLabel(value) {
    if (!value) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function emptyBlock(title, body, link, label) {
    return `<section class="route-empty"><span class="empty-mark" aria-hidden="true">↗</span><h2>${title}</h2><p>${body}</p><a class="button button-dark" href="${link}">${label}<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg></a></section>`;
  }

  function renderForbidden() {
    root.innerHTML = `<div class="route-wrap">${emptyBlock('Admins only.', 'This dashboard is available to administrator accounts. Log in with the seeded admin account or ask the project team for access.', '/browse', 'Back to browse')}</div>`;
  }

  function renderError(message) {
    root.innerHTML = `<div class="route-wrap">${emptyBlock('The dashboard could not load.', esc(message || 'Please reload this page, or try again in a moment.'), '/browse', 'Back to browse')}</div>`;
  }

  function renderLoading() {
    root.innerHTML = '<div class="route-wrap"><div class="route-heading"><div><h1>Admin dashboard.</h1><p>Loading users and listings…</p></div><span class="demo-badge">Administrator</span></div></div>';
  }

  function userRow(user, me) {
    const isSelf = String(user.id) === String(me.id);
    return `<div class="admin-row admin-user-row">
      <span class="admin-avatar" aria-hidden="true">${esc(String(user.name || '?').trim().charAt(0).toUpperCase())}</span>
      <div class="admin-main"><b>${esc(user.name)}${isSelf ? ' <em>(you)</em>' : ''}</b><span>${esc(user.email)}</span></div>
      <span class="admin-role${user.role === 'admin' ? ' is-admin' : ''}">${esc(user.role || 'user')}</span>
      <span class="admin-date">${esc(dateLabel(user.created_at))}</span>
      <div class="admin-actions">${isSelf ? '<span class="admin-note">Current account</span>' : `<button class="admin-btn admin-btn-danger" type="button" data-delete-user="${esc(user.id)}" data-label="${esc(user.name)}">Delete user</button>`}</div>
    </div>`;
  }

  function listingRow(item) {
    return `<div class="admin-row admin-listing-row">
      <a class="admin-thumb" href="/product?id=${encodeURIComponent(item.id)}"><img src="${esc(item.image || window.ListingStore.fallbackImage)}" alt="${esc(item.alt || `Photo for ${item.title}`)}" loading="lazy" decoding="async" /></a>
      <div class="admin-main"><a href="/product?id=${encodeURIComponent(item.id)}">${esc(item.title)}</a><span>${esc(categories[item.category] || item.category)}${item.seller ? ` · ${esc(item.seller)}` : ''}</span></div>
      <span class="admin-price">${money(item.price)}</span>
      <span class="status-pill${item.sold ? ' is-sold' : ''}">${item.sold ? 'Sold' : 'Available'}</span>
      <div class="admin-actions"><button class="admin-btn" type="button" data-edit-listing="${esc(item.id)}">Edit</button><button class="admin-btn" type="button" data-toggle-listing="${esc(item.id)}">${item.sold ? 'Mark available' : 'Mark sold'}</button><button class="admin-btn admin-btn-danger" type="button" data-delete-listing="${esc(item.id)}" data-label="${esc(item.title)}">Delete</button></div>
    </div>`;
  }

  function render() {
    const me = window.DemoAuth.currentUser();
    const listings = window.ListingStore.all();
    const sold = listings.filter((item) => item.sold).length;
    const admins = users.filter((user) => user.role === 'admin').length;
    root.innerHTML = `<div class="route-wrap admin-route"><div class="route-heading"><div><h1>Admin dashboard.</h1><p>Moderate accounts and every listing in the marketplace.</p></div><span class="demo-badge">Administrator</span></div>
      <div class="admin-stats"><div class="admin-stat"><span>Users</span><b>${users.length}</b><small>${admins} administrator${admins === 1 ? '' : 's'}</small></div><div class="admin-stat"><span>Listings</span><b>${listings.length}</b><small>Stored by the API</small></div><div class="admin-stat"><span>Sold</span><b>${sold}</b><small>${listings.length - sold} still available</small></div></div>
      <section class="admin-section" aria-labelledby="admin-users-title"><div class="admin-section-head"><div><h2 id="admin-users-title">Users</h2><p>Deleting a user also removes their listings.</p></div><span class="route-count">${users.length} accounts</span></div><div class="admin-list">${users.length ? users.map((user) => userRow(user, me)).join('') : '<p class="admin-empty">No users found.</p>'}</div></section>
      <section class="admin-section" aria-labelledby="admin-listings-title"><div class="admin-section-head"><div><h2 id="admin-listings-title">Listings</h2><p>Edit details, change availability, or delete any listing.</p></div><span class="route-count">${listings.length} listings</span></div><div class="admin-list">${listings.length ? listings.map(listingRow).join('') : '<p class="admin-empty">No listings have been posted yet.</p>'}</div></section>
      <p class="management-note">Administrator actions use the protected <code>/api/admin</code> routes.</p></div>`;

    root.querySelectorAll('[data-delete-user]').forEach((button) => button.addEventListener('click', () => askDelete('user', button.dataset.deleteUser, button.dataset.label)));
    root.querySelectorAll('[data-delete-listing]').forEach((button) => button.addEventListener('click', () => askDelete('listing', button.dataset.deleteListing, button.dataset.label)));
    root.querySelectorAll('[data-edit-listing]').forEach((button) => button.addEventListener('click', () => openEdit(button.dataset.editListing)));
    root.querySelectorAll('[data-toggle-listing]').forEach((button) => button.addEventListener('click', async () => {
      const item = window.ListingStore.find(button.dataset.toggleListing);
      if (!item) return;
      button.disabled = true;
      try {
        await window.Api.adminUpdateListing(item.id, { status: item.sold ? 'available' : 'sold' });
        await window.ListingStore.reload();
        notify(item.sold ? 'Listing marked available.' : 'Listing marked sold.');
        render();
      } catch (error) {
        button.disabled = false;
        notify(error.message || 'Could not update this listing.');
      }
    }));
  }

  function askDelete(type, id, label) {
    pendingDelete = { type, id };
    confirmDialog.querySelector('[data-confirm-title]').textContent = type === 'user' ? 'Delete this user?' : 'Delete this listing?';
    confirmDialog.querySelector('[data-confirm-copy]').textContent = type === 'user'
      ? `${label} will be removed along with all of their listings. This cannot be undone.`
      : `“${label}” will be permanently removed from the marketplace.`;
    confirmDialog.querySelector('[data-confirm-accept]').textContent = type === 'user' ? 'Delete user' : 'Delete listing';
    confirmDialog.showModal();
  }

  function openEdit(id) {
    const item = window.ListingStore.find(id);
    if (!item) return;
    editingId = item.id;
    editError.hidden = true;
    editForm.elements.title.value = item.title || '';
    editForm.elements.price.value = item.price ?? '';
    editForm.elements.category.value = item.category || 'Study';
    editForm.elements.condition.value = item.condition || 'Good condition';
    editForm.elements.status.value = item.status || 'available';
    editForm.elements.description.value = item.description || '';
    editDialog.showModal();
    editForm.elements.title.focus();
  }

  async function refresh() {
    const usersPayload = await window.Api.adminUsers();
    users = Array.isArray(usersPayload.data) ? usersPayload.data : [];
    const listingResult = await window.ListingStore.reload();
    if (!listingResult.ok) throw new Error(listingResult.message || 'Could not load listings.');
    render();
  }

  async function init() {
    if (!window.Api?.getStoredUser()) { renderForbidden(); return; }
    renderLoading();
    let me = null;
    try { me = await window.Api.me(); } catch (error) { renderError(error.message); return; }
    if (!me || me.role !== 'admin') { renderForbidden(); return; }
    try {
      await refresh();
    } catch (error) {
      if (error.status === 403) renderForbidden();
      else renderError(error.message);
    }
  }

  if (!confirmDialog.dataset.bound) {
    confirmDialog.dataset.bound = 'true';
    confirmDialog.addEventListener('close', async () => {
      if (confirmDialog.returnValue !== 'confirm' || !pendingDelete) { pendingDelete = null; return; }
      const { type, id } = pendingDelete;
      pendingDelete = null;
      try {
        if (type === 'user') await window.Api.adminDeleteUser(id);
        else await window.Api.adminDeleteListing(id);
        await refresh();
        notify(type === 'user' ? 'User deleted.' : 'Listing deleted.');
      } catch (error) {
        notify(error.message || 'Could not delete this item.');
      }
    });
  }

  editDialog.querySelectorAll('[data-edit-close]').forEach((button) => button.addEventListener('click', () => editDialog.close()));
  editDialog.addEventListener('click', (event) => { if (event.target === editDialog) editDialog.close(); });
  editForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!editingId) return;
    const price = Number(editForm.elements.price.value);
    if (!editForm.elements.title.value.trim() || !Number.isFinite(price) || price < 0) {
      editError.textContent = 'Add a title and a valid price before saving.';
      editError.hidden = false;
      return;
    }
    const button = editForm.querySelector('button[type="submit"]');
    const original = button.innerHTML;
    button.disabled = true;
    button.textContent = 'Saving…';
    editError.hidden = true;
    try {
      await window.Api.adminUpdateListing(editingId, {
        title: editForm.elements.title.value.trim(),
        price,
        category: editForm.elements.category.value,
        condition: editForm.elements.condition.value,
        status: editForm.elements.status.value,
        description: editForm.elements.description.value.trim() || null,
      });
      await window.ListingStore.reload();
      editDialog.close();
      notify('Listing updated by administrator.');
      render();
    } catch (error) {
      editError.textContent = error.message || 'Could not save this listing.';
      editError.hidden = false;
    } finally {
      button.disabled = false;
      button.innerHTML = original;
    }
  });

  init();
})();
