# Uni_MarketPlace_Backend

Work split between **2 backend members**, with **1 tester**.

## Table of Contents

- [Member 1: Auth & Account Creation](#member-1-auth--account-creation)
- [Member 2: CRUD Operations (Listings)](#member-2-crud-operations-listings)
- [Shared Agreement](#shared-agreement)
- [GitHub Workflow](#github-workflow)
- [Getting Started](#getting-started)
- [Member 3: Tester Instructions](#member-3-tester-instructions)

---

## Member 1: Auth & Account Creation

**Owner:** M. Abdullah (102)

**Goal:** Users can register, log in, log out, and view their own account.

### 1. Laravel Setup (first)

1. Create the project:
   ```bash
   composer create-project laravel/laravel backend
   ```
2. Configure `.env` to use SQLite:
   ```env
   DB_CONNECTION=sqlite
   ```
3. Create `backend/database/database.sqlite`.
4. Run the migrations:
   ```bash
   php artisan migrate
   ```

### 2. User / Auth Basics

- Use the default `users` migration/table (`name`, `email`, `password`).
- Create a simple `AuthController`.

### 3. API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|:----:|-------------|
| `POST` | `/api/register` | No | Validate name/email/password, create user, hash password, log in / return token |
| `POST` | `/api/login` | No | Validate credentials, log in / return token |
| `POST` | `/api/logout` | Yes | Log out |
| `GET` | `/api/me` | Yes | Return the current logged-in user |

### 4. Validation Rules

| Field | Rules |
|-------|-------|
| `name` | Required, min 2 |
| `email` | Required, valid, unique |
| `password` | Required, min 6/8, must be confirmed |

Return clear JSON errors: `422` for validation, `401` for bad login.

### 5. Auth Choice (class-friendly)

- **Option A (simplest):** Laravel Sanctum token auth for the API (`/api/*`). Return a token on login/register.
- **Option B:** Session auth (works best same-origin).

> [!IMPORTANT]
> Pick one with the team before coding. For this split frontend, a Sanctum token is usually easiest.

**Deliverable:** Auth endpoints working in Postman / Thunder Client, with a short note in `backend/README.md`.

---

## Member 2: M.Abdullah ( 123 ) CRUD Operations (Listings)

**Goal:** Logged-in users can create and manage their listings; anyone can view listings.

### 1. Database / Model

Create the model and migration:

```bash
php artisan make:model Listing -m
```

`listings` table (matches the current frontend):

| Column | Type / Notes |
|--------|--------------|
| `id` | Primary key |
| `user_id` | Foreign key to `users` |
| `title` | String |
| `category` | String: `Study` / `Tech` / `Home` / `Style` |
| `price` | Integer |
| `condition` | String |
| `description` | Text, nullable |
| `image` | String, nullable (URL) |
| `status` | String, default `available` (e.g. `available` / `sold`) |
| `created_at`, `updated_at` | Timestamps |

### 2. API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|:----:|-------------|
| `GET` | `/api/listings` | No | List all listings |
| `GET` | `/api/listings/{id}` | No | Single listing |
| `POST` | `/api/listings` | Yes | Create a listing |
| `PUT` | `/api/listings/{id}` | Owner | Update own listing |
| `DELETE` | `/api/listings/{id}` | Owner | Delete own listing |
| `PATCH` | `/api/listings/{id}/sold` | Owner | Mark sold/available *(optional)* |

Optional filters, if time allows:

```
GET /api/listings?category=&q=&min_price=&max_price=
```

### 3. Ownership / Validation

- Only the listing owner can update or delete.
- Validate required fields: `title`, `category`, `price`, `condition`.
- Return proper status codes: `200`, `201`, `403`, `404`, `422`.

### 4. Seeder (for demo/testing)

Add a seeder using the sample items from `js/data/marketplace-data.js` (or a few samples).

**Deliverable:** CRUD endpoints working in Postman / Thunder Client.

---

## Shared Agreement

Both members should follow these:

- **API base:** `/api/...`
- **Responses:** JSON, e.g. `{ "data": ..., "message": "..." }`. Keep it consistent.
- **Naming:** Use clear controller and route names (`routes/api.php`).
- **File ownership:** Don't edit the same files at the same time unnecessarily.
  - Member 1: auth routes and controller
  - Member 2: listing routes, controller and model
  - Coordinate on `routes/api.php`
- **CORS:** Allow the frontend origin if the frontend calls the API (`config/cors.php`).

---

## GitHub Workflow

How the 3 members will work. This assumes the repo is already on GitHub (replace `https://github.com/Zaibi321/Uni_MarketPlace_Backend` with your repo link).

### 1. One-Time Setup (everyone)

```bash
git clone https://github.com/Zaibi321/Uni_MarketPlace_Backend
cd WEB_PROJECT
```

Configure your name and email:

```bash
git config user.name "Your Name"
git config user.email "you@example.com"
```

### 2. Create the Backend Base (one person, once)

Member 1 (or team lead) creates the Laravel app and pushes the base:

```bash
composer create-project laravel/laravel backend
cd backend
cp .env.example .env
php artisan key:generate
# Set SQLite in .env and create database/database.sqlite
php artisan migrate
```

Commit and push the base so others start from the same point.

### 3. Branching Rules

- `main` = stable, working code.
- No one pushes directly to `main` (or only after agreement).
- Each task gets its own branch:

```bash
git checkout main
git pull origin main
git checkout -b feature/auth            # Member 1
# or
git checkout -b feature/listings-crud   # Member 2
```

### 4. Daily Workflow

```bash
# Before starting work
git checkout feature/your-branch
git pull origin main    # keeps your branch updated

# After changes
git add .
git commit -m "Add login and register API"
git push origin feature/your-branch
```

### 5. Pull Requests

1. When a feature is ready, open a Pull Request into `main`.
2. Add a short description: what was added and how to test it.
3. Member 3 tests the branch/PR.
4. Fix issues on the same branch and push again.
5. Merge only after the test passes.

### 6. Files NOT to Commit

Make sure `.gitignore` covers these (Laravel already does this inside `backend/`):

- `backend/vendor/`
- `backend/.env`
- `backend/database/database.sqlite` (usually don't commit a local DB)
- `node_modules/`

---

## Getting Started

For all members.

### Prerequisites

- PHP 8.2+ (or the version required by your Laravel version)
- Composer
- Git
- *(Optional)* Node.js/npm: only for frontend/Tailwind, not needed for API testing

### Run Locally

1. Clone the repo and enter the backend:
   ```bash
   git clone https://github.com/Zaibi321/Uni_MarketPlace_Backend
   cd WEB_PROJECT/backend
   ```
2. Install dependencies:
   ```bash
   composer install
   ```
3. Create the env file:
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```
4. Set SQLite in `.env`:
   ```env
   DB_CONNECTION=sqlite
   DB_DATABASE=/absolute/path/to/WEB_PROJECT/backend/database/database.sqlite
   ```
   Or set only `DB_CONNECTION=sqlite` and remove the other `DB_*` values. Laravel's default works when the file exists.
5. Create the DB file and migrate:
   ```bash
   touch database/database.sqlite
   php artisan migrate
   ```
6. Start the server:
   ```bash
   php artisan serve
   ```

The API runs at `http://127.0.0.1:8000`.

For the existing static frontend, use a local static server from the project root (e.g. VS Code Live Server) or:

```bash
python3 -m http.server 5500
```

---

## Member 3 m. Zakriya :  Tester Instructions

**Role:** Test changes, report bugs clearly, and confirm fixes. No need to build features.

### How to Get Started

1. Clone the repo and install the backend (steps above).
2. Ask the team for the branch/PR to test.
3. Check out that branch:
   ```bash
   git fetch origin
   git checkout feature/auth    # or the PR branch name
   composer install
   php artisan migrate
   php artisan serve
   ```
4. Test the API endpoints with Postman or Thunder Client (VS Code extension).

### What to Test: Auth (Member 1)

| Test Case | Expected Result |
|-----------|-----------------|
| Register with valid data | User created (`201`/`200`) |
| Register with existing email | Proper error |
| Register with missing/invalid fields | Validation errors |
| Login with correct credentials | Success with token/session |
| Login with wrong password | `401` / error message |
| `/api/me` when logged in | Returns user |
| `/api/me` with no token | `401` |
| Logout | Works |

### What to Test: Listings CRUD (Member 2)

| Test Case | Expected Result |
|-----------|-----------------|
| Get all listings (public) | List returns |
| Get one listing by id | Correct item |
| Get an invalid id | `404` |
| Create listing while logged in | Created |
| Create listing while logged out | `401` |
| Create listing with missing fields | `422` |
| Update own listing | Updates |
| Update/delete someone else's listing | `403` / blocked |
| Delete own listing | Removed |
| Mark sold (if added) | Works |

### How to Report Bugs (GitHub Issues)

Create an issue with:

- **Title:** short bug name
- **Branch/PR tested**
- **Steps to reproduce**
- **Expected result**
- **Actual result:** include error/response screenshot
- **Status:** open / fixed / retest passed

### Test Checklist

Use a shared message or issue:

- [ ] Register works
- [ ] Login works
- [ ] Logout works
- [ ] Create listing works
- [ ] List/detail works
- [ ] Update/delete own listing works
- [ ] Unauthorized/validation cases handled
