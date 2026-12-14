<?php

use App\Http\Controllers\AuthController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ListingController;
use App\Http\Controllers\AdminController;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::middleware('auth:sanctum')->get('/me', [AuthController::class, 'me']);
Route::middleware('auth:sanctum')->post('/logout', [AuthController::class, 'logout']);
Route::middleware(['auth:sanctum', 'admin'])->get('/admin/ping', function () {
    return response()->json(['message' => 'Welcome, admin']);
});
// Public Listing Routes
Route::get('/listings', [ListingController::class, 'index']);
Route::get('/listings/{id}', [ListingController::class, 'show']);

// Protected Listing Routes
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/listings', [ListingController::class, 'store']);
    Route::put('/listings/{id}', [ListingController::class, 'update']);
    Route::delete('/listings/{id}', [ListingController::class, 'destroy']);
});
// Admin Routes
Route::middleware(['auth:sanctum', 'admin'])->prefix('admin')->group(function () {

    // User Management
    Route::get('/users', [AdminController::class, 'users']);
    Route::delete('/users/{id}', [AdminController::class, 'deleteUser']);

    // Listing Management
    Route::put('/listings/{id}', [AdminController::class, 'updateListing']);
    Route::delete('/listings/{id}', [AdminController::class, 'deleteListing']);
});
