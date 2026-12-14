<?php
namespace Database\Seeders;

use App\Models\Category;
use App\Models\Task;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::firstOrCreate(
            ['email' => 'demo@example.com'],
            [
    'name'      => 'Demo User',
    'password'  => 'password123',
    'tagline'   => 'Dream Big, Work Hard',
    'education' => 'Computer Science Student',
    'location'  => 'Bangladesh',
    'interests' => ['Studying', 'Technology', 'Health & Wellness', 'Productivity'],
]
        );

        $cats = collect(['Work', 'Personal', 'Urgent', 'Learning'])
            ->mapWithKeys(fn ($n) => [$n => Category::firstOrCreate(['name' => $n])]);

        $tasks = [
            ['Work', 'Prepare weekly report', 'Collect metrics and send to the manager.', 'pending', 2],
            ['Work', 'Code review for PR #42', 'Review the authentication changes.', 'in_progress', 1],
            ['Personal', 'Buy groceries', 'Milk, eggs, rice, vegetables.', 'pending', 3],
            ['Personal', 'Go to the gym', null, 'completed', -1],
            ['Urgent', 'Fix production bug', 'Users cannot reset passwords.', 'in_progress', 0],
            ['Urgent', 'Renew server SSL certificate', null, 'pending', 1],
            ['Learning', 'Finish Laravel Sanctum tutorial', 'Token based API authentication.', 'completed', -2],
            ['Learning', 'Practice React hooks', 'useEffect, useMemo, custom hooks.', 'pending', 7],
        ];

        foreach ($tasks as [$cat, $title, $desc, $status, $days]) {
            Task::firstOrCreate(['title' => $title], [
                'category_id' => $cats[$cat]->id,
                'description' => $desc,
                'status'      => $status,
                'due_date'    => now()->addDays($days)->toDateString(),
            ]);
        }
    }
}
