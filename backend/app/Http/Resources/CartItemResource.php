<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\CartItem */
class CartItemResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $unitPrice = $this->product?->price_kes ?? 0;

        return [
            'id' => $this->id,
            'product_id' => $this->product_id,
            'product' => new ProductResource($this->whenLoaded('product')),
            'size' => $this->size,
            'color' => $this->color,
            'quantity' => $this->quantity,
            'line_total_kes' => $unitPrice * $this->quantity,
        ];
    }
}
