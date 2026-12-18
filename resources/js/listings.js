(function () {
  'use strict';

  var sample = (window.MARKETPLACE_LISTINGS && window.MARKETPLACE_LISTINGS[3]) || {};
  var fallbackImage = sample.image || '';
  var categories = { Study: 'Study & books', Tech: 'Tech', Home: 'Home & living', Style: 'Style' };

  var items = [];
  var loaded = false;
  var lastError = null;

  function timeAgo(value) {
    if (!value) return 'Recently added';
    var then = new Date(value).getTime();
    if (!Number.isFinite(then)) return 'Recently added';
    var diff = Date.now() - then;
    var day = 86400000;
    if (diff < 0) return 'Just added';
    if (diff < day) return 'Today';
    if (diff < day * 2) return 'Yesterday';
    if (diff < day * 7) return Math.floor(diff / day) + ' days ago';
    return new Date(value).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  }

  function adapt(item) {
    var id = String(item.id);
    var image = item.image || fallbackImage;
    var creditName = item.creditName;
    var credit = item.credit;

    if (!creditName) {
      if (image && image.indexOf('data:') === 0) {
        creditName = 'User selected';
        credit = 'https://unsplash.com/';
      } else if (!item.image || item.image === fallbackImage) {
        creditName = sample.creditName || 'Unsplash contributor';
        credit = sample.credit || 'https://unsplash.com/';
      } else {
        creditName = 'Community photo';
        credit = 'https://unsplash.com/';
      }
    }

    return Object.assign({}, item, {
      id: id,
      ownerId: item.user_id,
      userId: item.user_id,
      status: item.status || 'available',
      sold: (item.status || 'available') === 'sold',
      posted: timeAgo(item.created_at),
      createdAt: item.created_at ? Date.parse(item.created_at) : 0,
      seller: (item.user && item.user.name) || 'Student seller',
      ownerName: (item.user && item.user.name) || '',
      alt: item.alt || ('Photo for ' + item.title),
      image: image,
      credit: credit || 'https://unsplash.com/',
      creditName: creditName,
    });
  }

  async function load(force) {
    if (loaded && !force) return { ok: true, listings: all() };
    try {
      var payload = await window.Api.listings();
      items = (payload.data || []).map(adapt);
      loaded = true;
      lastError = null;
      return { ok: true, listings: all() };
    } catch (error) {
      lastError = error;
      return { ok: false, message: error.message || 'Could not load listings.' };
    }
  }

  function all() { return items.slice(); }
  function find(id) { return items.find(function (item) { return item.id === String(id); }) || null; }
  function mine(user) {
    if (!user) return [];
    return items.filter(function (item) { return String(item.ownerId) === String(user.id); });
  }
  function isLoaded() { return loaded; }
  function getError() { return lastError; }

  async function create(data) {
    var payload = await window.Api.createListing(data);
    var view = adapt(payload.data);
    items.unshift(view);
    return view;
  }

  async function update(id, data) {
    var payload = await window.Api.updateListing(id, data);
    var view = adapt(payload.data);
    items = items.map(function (item) { return item.id === view.id ? view : item; });
    return view;
  }

  async function remove(id) {
    await window.Api.deleteListing(id);
    items = items.filter(function (item) { return item.id !== String(id); });
  }

  async function reload() {
    loaded = false;
    return load(true);
  }

  function replace(view) {
    var adapted = adapt(view);
    items = items.map(function (item) { return item.id === adapted.id ? adapted : item; });
    return adapted;
  }

  window.ListingStore = {
    load: load,
    reload: reload,
    all: all,
    find: find,
    mine: mine,
    create: create,
    update: update,
    remove: remove,
    replace: replace,
    isLoaded: isLoaded,
    error: getError,
    adapt: adapt,
    categories: categories,
    fallbackImage: fallbackImage,
  };
})();
