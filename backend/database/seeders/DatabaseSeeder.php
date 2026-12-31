<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'demo@nairobithreads.co.ke'],
            [
                'name' => 'Amani Mwangi',
                'phone' => '0712345678',
                'role' => 'customer',
                'password' => Hash::make('password'),
            ]
        );

        $categoriesData = [
            [
                'name' => 'Men',
                'slug' => 'men',
                'image_url' => 'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'name' => 'Women',
                'slug' => 'women',
                'image_url' => 'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'name' => 'Hoodies',
                'slug' => 'hoodies',
                'image_url' => 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'name' => 'Sneakers',
                'slug' => 'sneakers',
                'image_url' => 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
            ],
            [
                'name' => 'Accessories',
                'slug' => 'accessories',
                'image_url' => 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=800&q=80',
            ],
        ];

        $categories = [];
        foreach ($categoriesData as $cat) {
            $categories[$cat['slug']] = Category::updateOrCreate(
                ['slug' => $cat['slug']],
                $cat
            );
        }

        $products = [
            // Men
            [
                'category' => 'men',
                'name' => 'Westlands Linen Overshirt',
                'description' => 'Breathable heavyweight cotton-linen overshirt tailored for Nairobi mornings and warm afternoons.',
                'price_kes' => 4200,
                'images' => [
                    'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80',
                    'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=800&q=80',
                ],
                'sizes' => ['S', 'M', 'L', 'XL'],
                'colors' => ['Sand', 'Olive', 'Obsidian'],
                'stock_qty' => 18,
                'is_featured' => true,
            ],
            [
                'category' => 'men',
                'name' => 'Kilimani Heavyweight Tee',
                'description' => 'Boxy 260gsm combed cotton tee with dropped shoulders and reinforced collar rib.',
                'price_kes' => 1800,
                'images' => [
                    'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80',
                ],
                'sizes' => ['S', 'M', 'L', 'XL'],
                'colors' => ['Off-White', 'Black', 'Stone'],
                'stock_qty' => 30,
                'is_featured' => false,
            ],
            [
                'category' => 'men',
                'name' => 'Lavington Pleated Chinos',
                'description' => 'Relaxed tapered cotton twill trousers with crisp single front pleats.',
                'price_kes' => 3600,
                'images' => [
                    'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=800&q=80',
                ],
                'sizes' => ['30', '32', '34', '36'],
                'colors' => ['Khaki', 'Charcoal'],
                'stock_qty' => 14,
                'is_featured' => false,
            ],
            [
                'category' => 'men',
                'name' => 'Rift Valley Denim Jacket',
                'description' => 'Structured mid-weight raw selvedge jacket with matte black hardware.',
                'price_kes' => 5900,
                'images' => [
                    'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?auto=format&fit=crop&w=800&q=80',
                ],
                'sizes' => ['M', 'L', 'XL'],
                'colors' => ['Indigo', 'Washed Black'],
                'stock_qty' => 9,
                'is_featured' => true,
            ],

            // Women
            [
                'category' => 'women',
                'name' => 'Karen Ribbed Midi Dress',
                'description' => 'Minimalist sleeveless knit dress with clean silhouette and effortless drape.',
                'price_kes' => 4500,
                'images' => [
                    'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=800&q=80',
                    'https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=800&q=80',
                ],
                'sizes' => ['XS', 'S', 'M', 'L'],
                'colors' => ['Cream', 'Espresso', 'Black'],
                'stock_qty' => 12,
                'is_featured' => true,
            ],
            [
                'category' => 'women',
                'name' => 'Runda Tailored Blazer',
                'description' => 'Double-breasted relaxed blazer crafted from soft viscose blend fabric.',
                'price_kes' => 6400,
                'images' => [
                    'https://images.unsplash.com/photo-1591369822096-ffd140ec948f?auto=format&fit=crop&w=800&q=80',
                ],
                'sizes' => ['XS', 'S', 'M', 'L'],
                'colors' => ['Oat', 'Black'],
                'stock_qty' => 8,
                'is_featured' => true,
            ],
            [
                'category' => 'women',
                'name' => 'Diani Linen Co-ord Set',
                'description' => 'Airy cropped button-down paired with wide-leg coastal linen trousers.',
                'price_kes' => 5200,
                'images' => [
                    'https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=800&q=80',
                ],
                'sizes' => ['S', 'M', 'L'],
                'colors' => ['Ivory', 'Terracotta'],
                'stock_qty' => 15,
                'is_featured' => false,
            ],
            [
                'category' => 'women',
                'name' => 'Muthaiga Silk Blouse',
                'description' => 'Fluid matte-finish button blouse with understated mother-of-pearl buttons.',
                'price_kes' => 3400,
                'images' => [
                    'https://images.unsplash.com/photo-1551163943-3f6a855d1153?auto=format&fit=crop&w=800&q=80',
                ],
                'sizes' => ['XS', 'S', 'M', 'L'],
                'colors' => ['Champagne', 'Black'],
                'stock_qty' => 16,
                'is_featured' => false,
            ],

            // Hoodies
            [
                'category' => 'hoodies',
                'name' => 'Nairobi Nights Heavy Hoodie',
                'description' => '450gsm brushed French terry hoodie with double-lined hood and zero drawstrings.',
                'price_kes' => 3900,
                'images' => [
                    'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80',
                ],
                'sizes' => ['S', 'M', 'L', 'XL'],
                'colors' => ['Heather Grey', 'Jet Black', 'Forest'],
                'stock_qty' => 24,
                'is_featured' => true,
            ],
            [
                'category' => 'hoodies',
                'name' => 'Ngong Hills Zip Fleece',
                'description' => 'Two-way metal zipper fleece designed for chilly highland evenings.',
                'price_kes' => 4400,
                'images' => [
                    'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=800&q=80',
                ],
                'sizes' => ['M', 'L', 'XL'],
                'colors' => ['Charcoal', 'Clay'],
                'stock_qty' => 11,
                'is_featured' => false,
            ],
            [
                'category' => 'hoodies',
                'name' => 'Studio Crewneck Sweatshirt',
                'description' => 'Garment-dyed cotton fleece sweatshirt with subtle embroidered chest mark.',
                'price_kes' => 3200,
                'images' => [
                    'https://images.unsplash.com/photo-1578768079052-aa76e52ff62e?auto=format&fit=crop&w=800&q=80',
                ],
                'sizes' => ['S', 'M', 'L', 'XL'],
                'colors' => ['Bone', 'Espresso'],
                'stock_qty' => 20,
                'is_featured' => false,
            ],

            // Sneakers
            [
                'category' => 'sneakers',
                'name' => 'Savannah Low Leather',
                'description' => 'Clean court silhouette in full-grain leather with stitched cup sole.',
                'price_kes' => 7500,
                'images' => [
                    'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80',
                ],
                'sizes' => ['39', '40', '41', '42', '43', '44'],
                'colors' => ['Chalk White', 'Triple Black'],
                'stock_qty' => 10,
                'is_featured' => true,
            ],
            [
                'category' => 'sneakers',
                'name' => 'Uhuru Runner 02',
                'description' => 'Lightweight mesh and suede runner built on cushioned EVA midsole foam.',
                'price_kes' => 6800,
                'images' => [
                    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
                ],
                'sizes' => ['38', '40', '41', '42', '43'],
                'colors' => ['Crimson', 'Stone Grey'],
                'stock_qty' => 13,
                'is_featured' => false,
            ],
            [
                'category' => 'sneakers',
                'name' => 'Kibera Street High-Top',
                'description' => 'Canvas and nubuck high-top sneaker finished with waxed cotton laces.',
                'price_kes' => 5600,
                'images' => [
                    'https://images.unsplash.com/photo-1600269452121-4f2416e55c28?auto=format&fit=crop&w=800&q=80',
                ],
                'sizes' => ['39', '41', '42', '43', '44'],
                'colors' => ['Cream/Black', 'Moss'],
                'stock_qty' => 7,
                'is_featured' => false,
            ],

            // Accessories
            [
                'category' => 'accessories',
                'name' => 'CBD Minimalist Watch',
                'description' => 'Brushed stainless steel 40mm case with Italian leather strap and sapphire glass.',
                'price_kes' => 8200,
                'images' => [
                    'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=800&q=80',
                ],
                'sizes' => ['One Size'],
                'colors' => ['Silver/Black', 'Gold/Brown'],
                'stock_qty' => 6,
                'is_featured' => true,
            ],
            [
                'category' => 'accessories',
                'name' => 'Maasai Canvas Tote',
                'description' => 'Oversized 16oz heavy canvas everyday tote with inner zip pocket.',
                'price_kes' => 2200,
                'images' => [
                    'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80',
                ],
                'sizes' => ['One Size'],
                'colors' => ['Natural', 'Black'],
                'stock_qty' => 25,
                'is_featured' => false,
            ],
            [
                'category' => 'accessories',
                'name' => 'Koinange Dad Cap',
                'description' => 'Unstructured washed cotton twill cap with tonal embroidery.',
                'price_kes' => 1400,
                'images' => [
                    'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=800&q=80',
                ],
                'sizes' => ['One Size'],
                'colors' => ['Black', 'Khaki', 'Forest'],
                'stock_qty' => 32,
                'is_featured' => false,
            ],
            [
                'category' => 'accessories',
                'name' => 'Equator Polarized Shades',
                'description' => 'Classic acetate frames with UV400 polarized lenses for equatorial sun.',
                'price_kes' => 2900,
                'images' => [
                    'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80',
                ],
                'sizes' => ['One Size'],
                'colors' => ['Tortoise', 'Matte Black'],
                'stock_qty' => 18,
                'is_featured' => false,
            ],
        ];

        foreach ($products as $item) {
            $slug = Str::slug($item['name']);
            Product::updateOrCreate(
                ['slug' => $slug],
                [
                    'category_id' => $categories[$item['category']]->id,
                    'name' => $item['name'],
                    'slug' => $slug,
                    'description' => $item['description'],
                    'price_kes' => $item['price_kes'],
                    'images' => $item['images'],
                    'sizes' => $item['sizes'],
                    'colors' => $item['colors'],
                    'stock_qty' => $item['stock_qty'],
                    'is_featured' => $item['is_featured'],
                ]
            );
        }
    }
}
