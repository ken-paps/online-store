<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    use HasFactory;

    protected $fillable = [
        'category_id',
        'name',
        'slug',
        'description',
        'price_kes',
        'images',
        'sizes',
        'colors',
        'stock_qty',
        'is_featured',
    ];

    protected function casts(): array
    {
        return [
            'price_kes' => 'integer',
            'stock_qty' => 'integer',
            'is_featured' => 'boolean',
            'images' => 'array',
            'sizes' => 'array',
            'colors' => 'array',
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function favorites(): HasMany
    {
        return $this->hasMany(Favorite::class);
    }
}
