<?php
namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class ProfileController extends Controller
{
    public function update(Request $request): JsonResponse
    {
        $user = $request->user();

        $data = $request->validate([
            'name'        => ['required', 'string', 'max:255'],
            'email'       => ['required', 'email', 'max:255', Rule::unique('users', 'email')->ignore($user->id)],
            'tagline'     => ['nullable', 'string', 'max:100'],
            'education'   => ['nullable', 'string', 'max:100'],
            'location'    => ['nullable', 'string', 'max:100'],
            'interests'   => ['nullable', 'array', 'max:8'],
            'interests.*' => ['string', 'max:30'],
        ]);

        $user->update($data);

        return response()->json(['message' => 'Profile updated.', 'user' => $user->fresh()]);
    }

    public function password(Request $request): JsonResponse
    {
        $data = $request->validate([
            'current_password' => ['required', 'string'],
            'password'         => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $this->checkPassword($request, $data['current_password'], 'current_password');
        $request->user()->update(['password' => $data['password']]);

        return response()->json(['message' => 'Password changed.']);
    }

    public function destroy(Request $request): JsonResponse
    {
        $data = $request->validate(['password' => ['required', 'string']]);

        $this->checkPassword($request, $data['password'], 'password');

        $user = $request->user();
        $user->tokens()->delete();
        $user->delete();

        return response()->json(['message' => 'Account deleted.']);
    }

    private function checkPassword(Request $request, string $plain, string $field): void
    {
        if (! Hash::check($plain, $request->user()->password)) {
            throw ValidationException::withMessages([$field => ['The password is incorrect.']]);
        }
    }
}