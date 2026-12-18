(function () {
  'use strict';

  // The Laravel backend runs on port 8000. Change this if the API moves.
  var BASE_URL = (window.APP_CONFIG && window.APP_CONFIG.API_BASE_URL) || window.location.origin;

  var USER_KEY = 'studentExchange.apiUser.v1';

  function getStoredUser() {
    try { return JSON.parse(localStorage.getItem(USER_KEY) || 'null'); } catch (error) { return null; }
  }

  function setStoredUser(user) {
    try {
      if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
      else localStorage.removeItem(USER_KEY);
    } catch (error) { /* Storage unavailable; the session lasts for this page only. */ }
  }

  function clearSession() {
    setStoredUser(null);
  }

  function saveSession(payload) {
    var data = (payload && payload.data) || {};
    if (!data.user) {
      throw new ApiError('The server response was missing the account.', 500);
    }
    setStoredUser(data.user);
    return data.user;
  }

  function firstErrorMessage(payload) {
    if (!payload) return '';
    if (payload.errors) {
      var fields = Object.keys(payload.errors);
      if (fields.length && Array.isArray(payload.errors[fields[0]]) && payload.errors[fields[0]].length) {
        return payload.errors[fields[0]][0];
      }
    }
    return payload.message || '';
  }

  function ApiError(message, status, payload) {
    this.name = 'ApiError';
    this.message = message;
    this.status = status || 0;
    this.payload = payload || null;
  }
  ApiError.prototype = Object.create(Error.prototype);
  ApiError.prototype.constructor = ApiError;

  function csrfToken() {
    var el = document.querySelector('meta[name="csrf-token"]');
    return el ? el.getAttribute('content') : '';
  }

  async function request(path, options) {
    options = options || {};
    var method = options.method || 'GET';
    var body = options.body;
    var auth = options.auth !== false;
    var headers = { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' };
    var csrf = csrfToken();
    if (csrf) headers['X-CSRF-TOKEN'] = csrf;

    if (body !== undefined) headers['Content-Type'] = 'application/json';

    var response;
    try {
      response = await fetch(BASE_URL + path, {
        method: method,
        headers: headers,
        credentials: 'same-origin',
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch (error) {
      throw new ApiError('Cannot reach the server right now. Please try again in a moment.', 0);
    }

    var payload = null;
    try { payload = await response.json(); } catch (error) { payload = null; }

    if (!response.ok) {
      throw new ApiError(firstErrorMessage(payload) || ('Request failed (' + response.status + ').'), response.status, payload);
    }

    return payload || {};
  }

  window.Api = {
    baseUrl: BASE_URL,
    getStoredUser: getStoredUser,
    clearSession: clearSession,
    request: request,
    register: function (data) {
      return request('/auth/register', { method: 'POST', body: data, auth: false });
    },
    verifyRegistration: function (data) {
      return request('/auth/verify-registration', { method: 'POST', body: data, auth: false }).then(saveSession);
    },
    resendRegistrationOtp: function (data) {
      return request('/auth/resend-registration-otp', { method: 'POST', body: data, auth: false });
    },
    login: function (data) {
      return request('/auth/login', { method: 'POST', body: data, auth: false }).then(saveSession);
    },
    me: function () {
      return request('/auth/me').then(function (payload) {
        var user = (payload && payload.data) || null;
        if (user) setStoredUser(user);
        return user;
      });
    },
    logout: function () {
      return request('/auth/logout', { method: 'POST' });
    },

    // ---- Listings CRUD ----
    listings: function (filters) {
      var query = '';
      if (filters) {
        var params = new URLSearchParams();
        Object.keys(filters).forEach(function (key) {
          var value = filters[key];
          if (value !== undefined && value !== null && value !== '') params.set(key, value);
        });
        query = params.toString() ? '?' + params.toString() : '';
      }
      return request('/market/listings' + query, { auth: false });
    },
    listing: function (id) {
      return request('/market/listings/' + encodeURIComponent(id), { auth: false });
    },
    createListing: function (data) {
      return request('/market/listings', { method: 'POST', body: data });
    },
    updateListing: function (id, data) {
      return request('/market/listings/' + encodeURIComponent(id), { method: 'PUT', body: data });
    },
    deleteListing: function (id) {
      return request('/market/listings/' + encodeURIComponent(id), { method: 'DELETE' });
    },

    // ---- Admin ----
    adminUsers: function () {
      return request('/market/admin/users');
    },
    adminDeleteUser: function (id) {
      return request('/market/admin/users/' + encodeURIComponent(id), { method: 'DELETE' });
    },
    adminUpdateListing: function (id, data) {
      return request('/market/admin/listings/' + encodeURIComponent(id), { method: 'PUT', body: data });
    },
    adminDeleteListing: function (id) {
      return request('/market/admin/listings/' + encodeURIComponent(id), { method: 'DELETE' });
    },
  };
})();
