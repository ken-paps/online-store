<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Order extends Model
{
    public const DELIVERY_FEE_KES = 300;

    protected $fillable = [
        'user_id',
        'order_number',
        'status',
        'subtotal_kes',
        'delivery_fee_kes',
        'total_kes',
        'delivery_address',
        'mpesa_phone',
        'payment_ref',
    ];

    protected function casts(): array
    {
        return [
            'subtotal_kes' => 'integer',
            'delivery_fee_kes' => 'integer',
            'total_kes' => 'integer',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }
}
