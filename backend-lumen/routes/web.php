<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\PostController;

$router->get('/', function () use ($router) {
    return response()->json([
        'message' => 'EnergeX Lumen API',
        'version' => '1.0.0',
        'status' => 'running'
    ]);
});

// Authentication routes
$router->group(['prefix' => 'api'], function () use ($router) {
    // Public routes
    $router->post('register', 'AuthController@register');
    $router->post('login', 'AuthController@login');
    
    // Protected routes
    $router->group(['middleware' => 'jwt.auth'], function () use ($router) {
        $router->get('me', 'AuthController@me');
        $router->post('logout', 'AuthController@logout');
        $router->post('refresh', 'AuthController@refresh');
        
        // Posts routes
        $router->get('posts', 'PostController@index');
        $router->post('posts', 'PostController@store');
        $router->get('posts/{id}', 'PostController@show');
        $router->put('posts/{id}', 'PostController@update');
        $router->delete('posts/{id}', 'PostController@destroy');
    });
});
