<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Order\StoreOrderRequest;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class OrderController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $orders = $request->user()
            ->orders()
            ->with('items.product.category')
            ->latest('id')
            ->get();

        return OrderResource::collection($orders);
    }

    public function show(Order $order): OrderResource
    {
        $this->authorize('view', $order);

        $order->load('items.product.category');

        return new OrderResource($order);
    }

    public function store(StoreOrderRequest $request): JsonResponse
    {
        $user = $request->user();
        $data = $request->validated();

        $order = DB::transaction(function () use ($user, $data) {
            $cartItems = $user->cartItems()->with('product')->get();

            if ($cartItems->isEmpty()) {
                throw ValidationException::withMessages([
                    'cart' => ['Your shopping bag is empty.'],
                ]);
            }

            $subtotal = 0;
            $lockedProducts = [];

            foreach ($cartItems as $item) {
                /** @var Product $product */
                $product = Product::where('id', $item->product_id)
                    ->lockForUpdate()
                    ->firstOrFail();

                if ($product->stock_qty < $item->quantity) {
                    throw ValidationException::withMessages([
                        'stock' => ["Insufficient stock for {$product->name}. Only {$product->stock_qty} left."],
                    ]);
                }

                $subtotal += $product->price_kes * $item->quantity;
                $lockedProducts[$item->id] = $product;
            }

            $deliveryFee = Order::DELIVERY_FEE_KES;
            $total = $subtotal + $deliveryFee;

            $order = Order::create([
                'user_id' => $user->id,
                'order_number' => 'NT-'.now()->format('Ymd').'-'.strtoupper(Str::random(5)),
                'status' => 'paid',
                'subtotal_kes' => $subtotal,
                'delivery_fee_kes' => $deliveryFee,
                'total_kes' => $total,
                'delivery_address' => $data['delivery_address'],
                'mpesa_phone' => $data['mpesa_phone'],
                'payment_ref' => 'MP'.strtoupper(Str::random(8)),
            ]);

            foreach ($cartItems as $item) {
                $product = $lockedProducts[$item->id];

                $order->items()->create([
                    'product_id' => $product->id,
                    'size' => $item->size,
                    'color' => $item->color,
                    'quantity' => $item->quantity,
                    'unit_price_kes' => $product->price_kes,
                ]);

                $product->decrement('stock_qty', $item->quantity);
            }

            $user->cartItems()->delete();

            return $order->load('items.product.category');
        });

        return (new OrderResource($order))
            ->response()
            ->setStatusCode(201);
    }
}
