<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin \App\Models\Order */
class OrderResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'order_number' => $this->order_number,
            'status' => $this->status,
            'subtotal_kes' => $this->subtotal_kes,
            'delivery_fee_kes' => $this->delivery_fee_kes,
            'total_kes' => $this->total_kes,
            'delivery_address' => $this->delivery_address,
            'mpesa_phone' => $this->mpesa_phone,
            'payment_ref' => $this->payment_ref,
            'items' => OrderItemResource::collection($this->whenLoaded('items')),
            'created_at' => $this->created_at?->toISOString(),
        ];
    }
}
