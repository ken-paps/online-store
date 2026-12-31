<?php

namespace App\Providers;

use App\Models\CartItem;
use App\Models\Order;
use App\Policies\CartItemPolicy;
use App\Policies\OrderPolicy;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        Gate::policy(CartItem::class, CartItemPolicy::class);
        Gate::policy(Order::class, OrderPolicy::class);

        RateLimiter::for('auth', function (Request $request) {
            return Limit::perMinute(15)->by($request->ip())->response(function () {
                return response()->json([
                    'message' => 'Too many authentication attempts. Please try again later.',
                ], 429);
            });
        });
    }
}
