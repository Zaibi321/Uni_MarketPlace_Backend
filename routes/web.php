<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ListingController;
use Illuminate\Support\Facades\Route;

Route::view('/', 'pages.home')->name('home');
Route::view('/browse', 'pages.browse')->name('browse');
Route::view('/product', 'pages.product')->name('product');
Route::view('/sell', 'pages.sell')->name('sell');
Route::view('/favorites', 'pages.favorites')->name('favorites');
Route::view('/my-listings', 'pages.my-listings')->name('my-listings');
Route::view('/my-account', 'pages.my-account')->name('my-account');
Route::view('/login', 'pages.login')->name('login');
Route::view('/signup', 'pages.signup')->name('signup');
Route::view('/admin', 'pages.admin')->name('admin');

// Convenience redirects for old static paths.
Route::redirect('/index.html', '/');
Route::redirect('/pages/{name}.html', '/{name}');

// Web JSON endpoints used by the frontend (session + CSRF, same-origin).
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/verify-registration', [AuthController::class, 'verifyRegistration']);
Route::post('/auth/resend-registration-otp', [AuthController::class, 'resendRegistrationOtp']);
Route::post('/auth/login', [AuthController::class, 'login']);
Route::post('/auth/logout', [AuthController::class, 'logout']);
Route::get('/auth/me', [AuthController::class, 'me']);

Route::get('/market/listings', [ListingController::class, 'index']);
Route::get('/market/listings/{id}', [ListingController::class, 'show']);
Route::middleware('auth')->group(function () {
    Route::post('/market/listings', [ListingController::class, 'store']);
    Route::put('/market/listings/{id}', [ListingController::class, 'update']);
    Route::delete('/market/listings/{id}', [ListingController::class, 'destroy']);
});

Route::middleware(['auth', 'admin'])->prefix('market/admin')->group(function () {
    Route::get('/users', [AdminController::class, 'users']);
    Route::delete('/users/{id}', [AdminController::class, 'deleteUser']);
    Route::put('/listings/{id}', [AdminController::class, 'updateListing']);
    Route::delete('/listings/{id}', [AdminController::class, 'deleteListing']);
});
