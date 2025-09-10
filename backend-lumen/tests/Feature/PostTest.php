<?php

namespace Tests\Feature;

use App\Models\Post;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PostTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Test getting all posts.
     *
     * @return void
     */
    public function test_can_get_all_posts()
    {
        $user = User::factory()->create();
        $token = auth()->login($user);

        Post::factory()->count(3)->create(['user_id' => $user->id]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token
        ])->getJson('/api/posts');

        $response->assertStatus(200)
                ->assertJson([
                    'success' => true
                ])
                ->assertJsonStructure([
                    'data' => [
                        'posts' => [
                            '*' => ['id', 'title', 'content', 'user_id', 'created_at', 'updated_at', 'user']
                        ]
                    ]
                ]);
    }

    /**
     * Test creating a new post.
     *
     * @return void
     */
    public function test_can_create_post()
    {
        $user = User::factory()->create();
        $token = auth()->login($user);

        $postData = [
            'title' => 'Test Post',
            'content' => 'This is a test post content.'
        ];

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token
        ])->postJson('/api/posts', $postData);

        $response->assertStatus(201)
                ->assertJson([
                    'success' => true,
                    'message' => 'Post created successfully'
                ])
                ->assertJsonStructure([
                    'data' => [
                        'post' => ['id', 'title', 'content', 'user_id', 'created_at', 'updated_at', 'user']
                    ]
                ]);

        $this->assertDatabaseHas('posts', [
            'title' => 'Test Post',
            'content' => 'This is a test post content.',
            'user_id' => $user->id
        ]);
    }

    /**
     * Test getting a single post.
     *
     * @return void
     */
    public function test_can_get_single_post()
    {
        $user = User::factory()->create();
        $token = auth()->login($user);
        $post = Post::factory()->create(['user_id' => $user->id]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token
        ])->getJson("/api/posts/{$post->id}");

        $response->assertStatus(200)
                ->assertJson([
                    'success' => true
                ])
                ->assertJsonStructure([
                    'data' => [
                        'post' => ['id', 'title', 'content', 'user_id', 'created_at', 'updated_at', 'user']
                    ]
                ]);
    }

    /**
     * Test updating a post.
     *
     * @return void
     */
    public function test_can_update_post()
    {
        $user = User::factory()->create();
        $token = auth()->login($user);
        $post = Post::factory()->create(['user_id' => $user->id]);

        $updateData = [
            'title' => 'Updated Post Title',
            'content' => 'Updated post content.'
        ];

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token
        ])->putJson("/api/posts/{$post->id}", $updateData);

        $response->assertStatus(200)
                ->assertJson([
                    'success' => true,
                    'message' => 'Post updated successfully'
                ]);

        $this->assertDatabaseHas('posts', [
            'id' => $post->id,
            'title' => 'Updated Post Title',
            'content' => 'Updated post content.'
        ]);
    }

    /**
     * Test deleting a post.
     *
     * @return void
     */
    public function test_can_delete_post()
    {
        $user = User::factory()->create();
        $token = auth()->login($user);
        $post = Post::factory()->create(['user_id' => $user->id]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token
        ])->deleteJson("/api/posts/{$post->id}");

        $response->assertStatus(200)
                ->assertJson([
                    'success' => true,
                    'message' => 'Post deleted successfully'
                ]);

        $this->assertDatabaseMissing('posts', ['id' => $post->id]);
    }

    /**
     * Test unauthorized access to posts.
     *
     * @return void
     */
    public function test_unauthorized_access_to_posts()
    {
        $response = $this->getJson('/api/posts');

        $response->assertStatus(401)
                ->assertJson([
                    'success' => false,
                    'message' => 'Unauthorized'
                ]);
    }
}
