<?php

namespace Tests\Feature;

use App\Models\CartItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class CartTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_add_update_and_remove_cart_items(): void
    {
        $user = User::factory()->create();
        $product = Product::factory()->create(['price_kes' => 2000, 'stock_qty' => 10]);

        Sanctum::actingAs($user);

        $add = $this->postJson('/api/v1/cart', [
            'product_id' => $product->id,
            'size' => 'L',
            'color' => 'Black',
            'quantity' => 2,
        ])->assertCreated();

        $itemId = $add->json('data.id');

        $this->getJson('/api/v1/cart')
            ->assertOk()
            ->assertJsonPath('summary.items_count', 2)
            ->assertJsonPath('summary.subtotal_kes', 4000)
            ->assertJsonPath('summary.delivery_fee_kes', 300)
            ->assertJsonPath('summary.total_kes', 4300);

        $this->patchJson("/api/v1/cart/{$itemId}", ['quantity' => 3])
            ->assertOk()
            ->assertJsonPath('data.quantity', 3);

        $this->deleteJson("/api/v1/cart/{$itemId}")->assertNoContent();
        $this->assertDatabaseCount('cart_items', 0);
    }

    public function test_user_cannot_modify_another_users_cart_item(): void
    {
        $owner = User::factory()->create();
        $intruder = User::factory()->create();
        $product = Product::factory()->create();

        $item = CartItem::create([
            'user_id' => $owner->id,
            'product_id' => $product->id,
            'size' => 'M',
            'color' => 'Cream',
            'quantity' => 1,
        ]);

        Sanctum::actingAs($intruder);

        $this->patchJson("/api/v1/cart/{$item->id}", ['quantity' => 5])->assertStatus(403);
        $this->deleteJson("/api/v1/cart/{$item->id}")->assertStatus(403);
    }
}
