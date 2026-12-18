<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\PersonalAccessToken;

class AuthController extends Controller
{
    public function register(RegisterRequest $request): JsonResponse
    {
        $user = User::create($request->validated());

        return response()->json([
            'message' => 'Registrasi berhasil.',
            'data' => [
                'user' => (new UserResource($user))->resolve($request),
                ...$this->issueToken($user),
            ],
        ], 201);
    }

    public function login(LoginRequest $request): JsonResponse
    {
        $credentials = $request->validated();

        $user = User::where('email', $credentials['email'])->first();

        if (! $user || ! Hash::check($credentials['password'], $user->password)) {
            return response()->json([
                'message' => 'Email atau kata sandi salah.',
                'code' => 'INVALID_CREDENTIALS',
            ], 401);
        }

        return response()->json([
            'message' => 'Login berhasil.',
            'data' => [
                'user' => (new UserResource($user))->resolve($request),
                ...$this->issueToken($user),
            ],
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        $token = $request->user()->currentAccessToken();

        if ($token instanceof PersonalAccessToken) {
            $token->delete();
        }

        return response()->json([
            'message' => 'Logout berhasil.',
        ]);
    }

    /**
     * @return array{token: string, token_type: string, expires_in: int|null, expires_at: string|null}
     */
    private function issueToken(User $user): array
    {
        $expirationMinutes = (int) config('sanctum.expiration');

        if ($expirationMinutes > 0) {
            $expiresAt = now()->addMinutes($expirationMinutes);
            $token = $user->createToken('auth-token', ['*'], $expiresAt);

            return [
                'token' => $token->plainTextToken,
                'token_type' => 'Bearer',
                'expires_in' => $expirationMinutes * 60,
                'expires_at' => $expiresAt->toISOString(),
            ];
        }

        $token = $user->createToken('auth-token');

        return [
            'token' => $token->plainTextToken,
            'token_type' => 'Bearer',
            'expires_in' => null,
            'expires_at' => null,
        ];
    }
}
