<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('order_number', 32)->unique();
            $table->enum('status', ['pending', 'paid', 'shipped', 'delivered'])->default('pending');
            $table->unsignedInteger('subtotal_kes');
            $table->unsignedInteger('delivery_fee_kes');
            $table->unsignedInteger('total_kes');
            $table->string('delivery_address', 500);
            $table->string('mpesa_phone', 24);
            $table->string('payment_ref', 40)->nullable();
            $table->timestamps();

            $table->index(['user_id', 'created_at']);
        });

        Schema::create('order_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained()->cascadeOnDelete();
            $table->foreignId('product_id')->constrained()->restrictOnDelete();
            $table->string('size', 24);
            $table->string('color', 40);
            $table->unsignedInteger('quantity');
            $table->unsignedInteger('unit_price_kes');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('order_items');
        Schema::dropIfExists('orders');
    }
};
