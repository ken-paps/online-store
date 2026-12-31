<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_register_login_fetch_me_and_logout(): void
    {
        $register = $this->postJson('/api/v1/auth/register', [
            'name' => 'Wanjiku Kamau',
            'email' => 'wanjiku@nairobithreads.co.ke',
            'phone' => '0712345678',
            'password' => 'secret123',
            'password_confirmation' => 'secret123',
        ]);

        $register->assertCreated()
            ->assertJsonPath('user.role', 'customer')
            ->assertJsonStructure(['user', 'token', 'token_type']);

        $login = $this->postJson('/api/v1/auth/login', [
            'email' => 'wanjiku@nairobithreads.co.ke',
            'password' => 'secret123',
        ])->assertOk();

        $token = $login->json('token');

        $this->withToken($token)
            ->getJson('/api/v1/auth/me')
            ->assertOk()
            ->assertJsonPath('data.email', 'wanjiku@nairobithreads.co.ke');

        $this->withToken($token)
            ->postJson('/api/v1/auth/logout')
            ->assertOk();

        $this->assertDatabaseCount('personal_access_tokens', 1);
    }

    public function test_invalid_login_returns_401(): void
    {
        User::factory()->create([
            'email' => 'demo@nairobithreads.co.ke',
            'password' => 'password',
        ]);

        $this->postJson('/api/v1/auth/login', [
            'email' => 'demo@nairobithreads.co.ke',
            'password' => 'wrongpass',
        ])->assertStatus(401);
    }
}
