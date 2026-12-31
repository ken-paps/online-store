<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->string('slug')->unique();
            $table->text('description');
            $table->unsignedInteger('price_kes');
            $table->json('images');
            $table->json('sizes');
            $table->json('colors');
            $table->unsignedInteger('stock_qty')->default(0);
            $table->boolean('is_featured')->default(false);
            $table->timestamps();

            $table->index(['category_id', 'is_featured']);
            $table->index('price_kes');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
