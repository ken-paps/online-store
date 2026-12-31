<?php

namespace Tests\Feature;

use App\Models\CartItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class OrderTest extends TestCase
{
    use RefreshDatabase;

    public function test_checkout_creates_order_deducts_stock_and_clears_cart(): void
    {
        $user = User::factory()->create();
        $product = Product::factory()->create(['price_kes' => 4500, 'stock_qty' => 5]);

        CartItem::create([
            'user_id' => $user->id,
            'product_id' => $product->id,
            'size' => 'M',
            'color' => 'Black',
            'quantity' => 2,
        ]);

        Sanctum::actingAs($user);

        $response = $this->postJson('/api/v1/orders', [
            'delivery_address' => 'Kilimani, Argwings Kodhek Rd, Apt 4B',
            'mpesa_phone' => '0712345678',
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.status', 'paid')
            ->assertJsonPath('data.subtotal_kes', 9000)
            ->assertJsonPath('data.delivery_fee_kes', 300)
            ->assertJsonPath('data.total_kes', 9300)
            ->assertJsonStructure([
                'data' => ['order_number', 'payment_ref', 'items'],
            ]);

        $this->assertEquals(3, $product->fresh()->stock_qty);
        $this->assertDatabaseCount('cart_items', 0);
    }

    public function test_checkout_fails_when_stock_is_insufficient(): void
    {
        $user = User::factory()->create();
        $product = Product::factory()->create(['price_kes' => 3000, 'stock_qty' => 1]);

        CartItem::create([
            'user_id' => $user->id,
            'product_id' => $product->id,
            'size' => 'L',
            'color' => 'Stone',
            'quantity' => 3,
        ]);

        Sanctum::actingAs($user);

        $this->postJson('/api/v1/orders', [
            'delivery_address' => 'Westlands, Waiyaki Way',
            'mpesa_phone' => '254712345678',
        ])->assertStatus(422)
            ->assertJsonValidationErrors(['stock']);

        $this->assertEquals(1, $product->fresh()->stock_qty);
        $this->assertDatabaseCount('orders', 0);
    }
}
