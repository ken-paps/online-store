<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Cart\StoreCartItemRequest;
use App\Http\Requests\Cart\UpdateCartItemRequest;
use App\Http\Resources\CartItemResource;
use App\Models\CartItem;
use App\Models\Order;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CartController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        return $this->cartResponse($request);
    }

    public function store(StoreCartItemRequest $request): JsonResponse
    {
        $data = $request->validated();
        $product = Product::findOrFail($data['product_id']);

        if ($product->stock_qty < 1) {
            return response()->json([
                'message' => 'This item is currently out of stock.',
            ], 422);
        }

        $existing = CartItem::where('user_id', $request->user()->id)
            ->where('product_id', $product->id)
            ->where('size', $data['size'])
            ->where('color', $data['color'])
            ->first();

        $newQty = ($existing?->quantity ?? 0) + (int) $data['quantity'];

        if ($newQty > $product->stock_qty) {
            return response()->json([
                'message' => "Only {$product->stock_qty} item(s) available in stock.",
            ], 422);
        }

        if ($existing) {
            $existing->update(['quantity' => $newQty]);
            $item = $existing;
        } else {
            $item = CartItem::create([
                'user_id' => $request->user()->id,
                'product_id' => $product->id,
                'size' => $data['size'],
                'color' => $data['color'],
                'quantity' => $newQty,
            ]);
        }

        $item->load('product.category');

        return (new CartItemResource($item))
            ->response()
            ->setStatusCode($existing ? 200 : 201);
    }

    public function update(UpdateCartItemRequest $request, CartItem $cartItem): JsonResponse
    {
        $this->authorize('update', $cartItem);

        $quantity = (int) $request->validated('quantity');
        $cartItem->load('product');

        if ($quantity > $cartItem->product->stock_qty) {
            return response()->json([
                'message' => "Only {$cartItem->product->stock_qty} item(s) available in stock.",
            ], 422);
        }

        $cartItem->update(['quantity' => $quantity]);
        $cartItem->load('product.category');

        return (new CartItemResource($cartItem))->response();
    }

    public function destroy(CartItem $cartItem): JsonResponse
    {
        $this->authorize('delete', $cartItem);

        $cartItem->delete();

        return response()->json(null, 204);
    }

    public function clear(Request $request): JsonResponse
    {
        $request->user()->cartItems()->delete();

        return response()->json(null, 204);
    }

    private function cartResponse(Request $request): JsonResponse
    {
        $items = $request->user()
            ->cartItems()
            ->with('product.category')
            ->latest('id')
            ->get();

        $subtotal = $items->sum(fn (CartItem $item) => $item->product->price_kes * $item->quantity);
        $deliveryFee = $items->isNotEmpty() ? Order::DELIVERY_FEE_KES : 0;

        return response()->json([
            'data' => CartItemResource::collection($items),
            'summary' => [
                'items_count' => (int) $items->sum('quantity'),
                'subtotal_kes' => (int) $subtotal,
                'delivery_fee_kes' => $deliveryFee,
                'total_kes' => (int) ($subtotal + $deliveryFee),
            ],
        ]);
    }
}
