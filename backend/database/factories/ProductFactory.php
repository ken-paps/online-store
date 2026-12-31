<?php

namespace Database\Factories;

use App\Models\Category;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/** @extends Factory<\App\Models\Product> */
class ProductFactory extends Factory
{
    public function definition(): array
    {
        $name = ucwords(fake()->words(3, true));

        return [
            'category_id' => Category::factory(),
            'name' => $name,
            'slug' => Str::slug($name).'-'.fake()->unique()->numberBetween(100, 9999),
            'description' => fake()->sentence(16),
            'price_kes' => fake()->numberBetween(1200, 9500),
            'images' => [
                'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80',
            ],
            'sizes' => ['S', 'M', 'L', 'XL'],
            'colors' => ['Black', 'Cream'],
            'stock_qty' => 15,
            'is_featured' => false,
        ];
    }
}
