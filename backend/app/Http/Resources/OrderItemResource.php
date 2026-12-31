<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\OrderItem */
class OrderItemResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'product_id' => $this->product_id,
            'product' => new ProductResource($this->whenLoaded('product')),
            'size' => $this->size,
            'color' => $this->color,
            'quantity' => $this->quantity,
            'unit_price_kes' => $this->unit_price_kes,
            'line_total_kes' => $this->unit_price_kes * $this->quantity,
        ];
    }
}
