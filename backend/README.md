# Backend (Laravel API)

## Auth API (Sanctum tokens)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/register | No | Create user, returns token |
| POST | /api/login | No | Login, returns token |
| POST | /api/logout | Yes | Delete current token |
| GET | /api/me | Yes | Current user |

Send the token in the header: `Authorization: Bearer <token>`
Also send: `Accept: application/json`

Errors: 422 for validation, 401 for bad login or missing token.

## Setup
...
composer install
cp .env.example .env
php artisan key:generate
touch database/database.sqlite   (Windows: type nul > database\database.sqlite)
php artisan migrate
php artisan serve
...
