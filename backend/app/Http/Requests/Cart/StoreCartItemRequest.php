<?php

namespace App\Http\Requests\Cart;

use Illuminate\Foundation\Http\FormRequest;

class StoreCartItemRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'product_id' => ['required', 'integer', 'exists:products,id'],
            'size' => ['required', 'string', 'max:24'],
            'color' => ['required', 'string', 'max:40'],
            'quantity' => ['required', 'integer', 'min:1', 'max:20'],
        ];
    }
}
