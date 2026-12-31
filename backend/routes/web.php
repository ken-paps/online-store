<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json([
        'name' => config('app.name'),
        'version' => 'v1',
        'status' => 'ok',
        'api_base' => url('/api/v1'),
    ]);
});
