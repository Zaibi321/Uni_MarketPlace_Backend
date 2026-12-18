<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Listing;
use Illuminate\Http\Request;

class AdminController extends Controller
{
    // View all users
    public function users()
    {
        $users = User::latest()->get([
        'id',
        'name',
        'email',
        'role',
        'created_at'
]);

        return response()->json([
            'data' => $users,
            'message' => 'Users retrieved successfully'
        ], 200);
    }

    // Delete a user
    public function deleteUser(Request $request, $id)
    {
        $user = User::findOrFail($id);

        if ($user->id === $request->user()->id) {
            return response()->json([
                'data' => null,
                'message' => 'Admin cannot delete their own account'
            ], 403);
        }

        $user->delete();

        return response()->json([
            'data' => null,
            'message' => 'User deleted successfully'
        ], 200);
    }

    // Update any listing
    public function updateListing(Request $request, $id)
    {
        $listing = Listing::findOrFail($id);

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
            'message' => 'Listing updated successfully by admin'
        ], 200);
    }

    // Delete any listing
    public function deleteListing($id)
    {
        $listing = Listing::findOrFail($id);

        $listing->delete();

        return response()->json([
            'data' => null,
            'message' => 'Listing deleted successfully by admin'
        ], 200);
    }
}
