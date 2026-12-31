<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProductTest extends TestCase
{
    use RefreshDatabase;

    public function test_products_support_category_search_featured_and_sort_filters(): void
    {
        $hoodies = Category::factory()->create(['name' => 'Hoodies', 'slug' => 'hoodies']);
        $men = Category::factory()->create(['name' => 'Men', 'slug' => 'men']);

        Product::factory()->create([
            'category_id' => $hoodies->id,
            'name' => 'Nairobi Heavy Hoodie',
            'price_kes' => 3900,
            'is_featured' => true,
        ]);

        Product::factory()->create([
            'category_id' => $hoodies->id,
            'name' => 'Zip Fleece Hoodie',
            'price_kes' => 5200,
            'is_featured' => false,
        ]);

        Product::factory()->create([
            'category_id' => $men->id,
            'name' => 'Linen Shirt',
            'price_kes' => 2500,
            'is_featured' => false,
        ]);

        $this->getJson('/api/v1/categories')->assertOk()->assertJsonCount(2, 'data');

        $this->getJson('/api/v1/products?category=hoodies&sort=price_desc')
            ->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.name', 'Zip Fleece Hoodie');

        $this->getJson('/api/v1/products?search=Linen')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Linen Shirt');

        $this->getJson('/api/v1/products?featured=1')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.name', 'Nairobi Heavy Hoodie');
    }
}
