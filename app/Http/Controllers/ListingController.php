<?php

namespace App\Http\Controllers;

use App\Models\Listing;
use Illuminate\Http\Request;

class ListingController extends Controller
{ 
    // Get all listings
    public function index(Request $request)
    {
        // Validate filters
        $request->validate([
            'category' => 'sometimes|in:Study,Tech,Home,Style',
            'q' => 'sometimes|string|max:255',
            'min_price' => 'sometimes|integer|min:0',
            'max_price' => 'sometimes|integer|min:0|gte:min_price',
        ]);

        $query = Listing::with('user:id,name');

        if ($request->filled('category')) {
            $query->where('category', $request->category);
        }

        if ($request->filled('q')) {
            $query->where('title', 'like', '%' . $request->q . '%');
        }

        if ($request->filled('min_price')) {
            $query->where('price', '>=', $request->min_price);
        }

        if ($request->filled('max_price')) {
            $query->where('price', '<=', $request->max_price);
        }

        $listings = $query->latest()->get();

        return response()->json([
            'data' => $listings,
            'message' => 'Listings retrieved successfully'
        ], 200);
    }

    // Get single listing
    public function show($id)
    {
        $listing = Listing::with('user:id,name')->findOrFail($id);

        return response()->json([
            'data' => $listing,
            'message' => 'Listing retrieved successfully'
        ], 200);
    }

    // Create new listing
    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'category' => 'required|in:Study,Tech,Home,Style',
            'price' => 'required|integer|min:0',
            'condition' => 'required|string|max:255',
            'phone_number' => 'required|string|max:30',
            'description' => 'nullable|string',
            'image' => 'nullable|string',
        ]);

        $validated['user_id'] = $request->user()->id;

        $listing = Listing::create($validated);
        $listing->load('user:id,name');

        return response()->json([
            'data' => $listing,
            'message' => 'Listing created successfully'
        ], 201);
    }

    // Update existing listing
    public function update(Request $request, $id)
    {
        $listing = Listing::findOrFail($id);

        if ($listing->user_id !== $request->user()->id) {
            return response()->json([
                'data' => null,
                'message' => 'You are not allowed to update this listing'
            ], 403);
        }

        $validated = $request->validate([
            'title' => 'sometimes|required|string|max:255',
            'category' => 'sometimes|required|in:Study,Tech,Home,Style',
            'price' => 'sometimes|required|integer|min:0',
            'condition' => 'sometimes|required|string|max:255',
            'phone_number' => 'sometimes|required|string|max:30',
            'description' => 'nullable|string',
            'image' => 'nullable|string',
            'status' => 'sometimes|required|in:available,sold',
        ]);

        $listing->update($validated);
        $listing->load('user:id,name');

        return response()->json([
            'data' => $listing,
            'message' => 'Listing updated successfully'
        ], 200);
    }

    // Delete listing
    public function destroy(Request $request, $id)
    {
        $listing = Listing::findOrFail($id);

        if ($listing->user_id !== $request->user()->id) {
            return response()->json([
                'data' => null,
                'message' => 'You are not allowed to delete this listing'
            ], 403);
        }

        $listing->delete();

        return response()->json([
            'data' => null,
            'message' => 'Listing deleted successfully'
        ], 200);
    }
}
