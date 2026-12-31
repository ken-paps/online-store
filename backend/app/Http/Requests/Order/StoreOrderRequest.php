<?php

namespace App\Http\Requests\Order;

use Illuminate\Foundation\Http\FormRequest;

class StoreOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'delivery_address' => ['required', 'string', 'min:5', 'max:500'],
            'mpesa_phone' => [
                'required',
                'string',
                'regex:/^(?:254|\+254|0)(?:7|1)\d{8}$/',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'mpesa_phone.regex' => 'Enter a valid Kenyan M-Pesa number (e.g. 0712345678 or 254712345678).',
        ];
    }
}
