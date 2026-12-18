<?php

namespace App\Http\Controllers;

use App\Mail\RegistrationOtp;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

class AuthController extends Controller
{
    private const OTP_TTL_MINUTES = 10;
    private const MAX_OTP_ATTEMPTS = 5;

    public function register(Request $request)
    {
        $email = strtolower(trim((string) $request->input('email', '')));
        $request->merge(['email' => $email]);

        $validated = $request->validate([
            'name' => 'required|string|min:2',
            'email' => ['required', 'email', 'regex:/@numls\.edu\.pk$/i', 'unique:users,email'],
            'password' => 'required|min:8|confirmed',
        ], [
            'email.regex' => 'You don\'t belong to this university.',
        ]);

        $otp = str_pad((string) random_int(0, 9999), 4, '0', STR_PAD_LEFT);
        $key = $this->otpCacheKey($email);
        $expiresAt = now()->addMinutes(self::OTP_TTL_MINUTES);
        $pending = [
            'name' => $validated['name'],
            'email' => $email,
            'password_hash' => Hash::make($validated['password']),
            'otp_hash' => Hash::make($otp),
            'attempts' => 0,
            'expires_at' => $expiresAt->timestamp,
            'last_sent_at' => now()->timestamp,
        ];

        if (! $this->sendOtp($email, $otp)) {
            return response()->json([
                'message' => 'Could not send the verification email. Please try again later.',
            ], 502);
        }

        Cache::put($key, $pending, $expiresAt);

        return response()->json([
            'data' => ['email' => $email],
            'message' => 'Verification code sent to your university email.',
        ], 200);
    }

    public function verifyRegistration(Request $request)
    {
        $email = strtolower(trim((string) $request->input('email', '')));
        $request->merge(['email' => $email]);

        $validated = $request->validate([
            'email' => ['required', 'email', 'regex:/@numls\.edu\.pk$/i'],
            'otp' => 'required|digits:4',
        ], [
            'email.regex' => 'You don\'t belong to this university.',
        ]);

        $key = $this->otpCacheKey($validated['email']);
        $pending = Cache::get($key);

        if (! $pending) {
            return response()->json([
                'message' => 'Start registration again to receive a new verification code.',
            ], 422);
        }

        if ($pending['expires_at'] < now()->timestamp) {
            Cache::forget($key);

            return response()->json([
                'message' => 'That verification code has expired. Request a new one.',
            ], 422);
        }

        if ($pending['attempts'] >= self::MAX_OTP_ATTEMPTS) {
            Cache::forget($key);

            return response()->json([
                'message' => 'Too many incorrect attempts. Start registration again.',
            ], 422);
        }

        if (! Hash::check($validated['otp'], $pending['otp_hash'])) {
            $pending['attempts']++;
            Cache::put($key, $pending, now()->addMinutes(self::OTP_TTL_MINUTES));

            return response()->json([
                'message' => 'That verification code is not correct.',
            ], 422);
        }

        if (User::where('email', $validated['email'])->exists()) {
            Cache::forget($key);

            return response()->json([
                'message' => 'An account with this email already exists. Please log in.',
            ], 422);
        }

        $user = User::create([
            'name' => $pending['name'],
            'email' => $pending['email'],
            'password' => $pending['password_hash'],
        ]);

        Cache::forget($key);
        Auth::login($user);
        $request->session()->regenerate();

        return response()->json([
            'data' => ['user' => $user],
            'message' => 'Registered successfully',
        ], 201);
    }

    public function resendRegistrationOtp(Request $request)
    {
        $email = strtolower(trim((string) $request->input('email', '')));
        $request->merge(['email' => $email]);

        $request->validate([
            'email' => ['required', 'email', 'regex:/@numls\.edu\.pk$/i'],
        ], [
            'email.regex' => 'You don\'t belong to this university.',
        ]);

        $key = $this->otpCacheKey($email);
        $pending = Cache::get($key);

        if (! $pending) {
            return response()->json([
                'message' => 'Start registration again to receive a new verification code.',
            ], 422);
        }

        if (now()->timestamp - $pending['last_sent_at'] < 60) {
            return response()->json([
                'message' => 'Please wait a minute before requesting another code.',
            ], 429);
        }

        $otp = str_pad((string) random_int(0, 9999), 4, '0', STR_PAD_LEFT);
        $expiresAt = now()->addMinutes(self::OTP_TTL_MINUTES);
        $pending['otp_hash'] = Hash::make($otp);
        $pending['attempts'] = 0;
        $pending['expires_at'] = $expiresAt->timestamp;
        $pending['last_sent_at'] = now()->timestamp;

        if (! $this->sendOtp($email, $otp)) {
            return response()->json([
                'message' => 'Could not send the verification email. Please try again later.',
            ], 502);
        }

        Cache::put($key, $pending, $expiresAt);

        return response()->json([
            'data' => ['email' => $email],
            'message' => 'A new verification code has been sent.',
        ], 200);
    }

    public function login(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);

        $user = User::where('email', strtolower(trim($validated['email'])))->first();

        if (! $user || ! Hash::check($validated['password'], $user->password)) {
            return response()->json([
                'message' => 'Invalid email or password',
            ], 401);
        }

        Auth::login($user);
        $request->session()->regenerate();

        return response()->json([
            'data' => [
                'user' => $user,
            ],
            'message' => 'Logged in successfully',
        ], 200);
    }

    public function me(Request $request)
    {
        $user = $request->user();

        if (! $user) {
            return response()->json([
                'data' => null,
                'message' => 'Unauthenticated.',
            ], 401);
        }

        return response()->json([
            'data' => $user,
            'message' => 'Current user',
        ], 200);
    }

    public function logout(Request $request)
    {
        // Session-based logout (web).

        Auth::guard('web')->logout();
        if ($request->hasSession()) {
            $request->session()->invalidate();
            $request->session()->regenerateToken();
        }

        return response()->json([
            'message' => 'Logged out successfully',
        ], 200);
    }

    private function sendOtp(string $email, string $otp): bool
    {
        try {
            Mail::to($email)->send(new RegistrationOtp($otp));
            return true;
        } catch (\Throwable $error) {
            Log::error('Registration OTP email could not be sent.', [
                'email' => $email,
                'error' => $error->getMessage(),
            ]);

            return false;
        }
    }

    private function otpCacheKey(string $email): string
    {
        return 'registration-otp:'.sha1(strtolower($email));
    }
}
