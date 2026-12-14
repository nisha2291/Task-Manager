<?php
namespace App\Http\Controllers;

use App\Http\Requests\StoreTaskRequest;
use App\Http\Requests\UpdateTaskRequest;
use App\Models\Task;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TaskController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $tasks = Task::with('category')
            ->when($request->filled('status'), fn ($q) => $q->where('status', $request->status))
            ->when($request->filled('category_id'), fn ($q) => $q->where('category_id', $request->category_id))
            ->latest('id')
            ->get();

        return response()->json(['data' => $tasks]);
    }

    public function store(StoreTaskRequest $request): JsonResponse
    {
        $task = Task::create($request->validated())->load('category');

        return response()->json(['message' => 'Task created.', 'data' => $task], 201);
    }

    public function update(UpdateTaskRequest $request, string $id): JsonResponse
    {
        $task = Task::find($id);
        if (! $task) return $this->notFound();

        $task->update($request->validated());

        return response()->json(['message' => 'Task updated.', 'data' => $task->load('category')]);
    }

    public function destroy(string $id): JsonResponse
    {
        $task = Task::find($id);
        if (! $task) return $this->notFound();

        $task->delete();

        return response()->json(['message' => 'Task deleted.']);
    }

    private function notFound(): JsonResponse
    {
        return response()->json(['message' => 'Task not found.'], 404);
    }
}
