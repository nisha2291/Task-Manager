<?php
namespace App\Http\Requests;

use App\Models\Task;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateTaskRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    // "sometimes" allows partial updates (e.g. only { "status": "completed" })
    public function rules(): array
    {
        return [
            'title'       => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'category_id' => ['sometimes', 'required', 'integer', 'exists:categories,id'],
            'status'      => ['sometimes', 'required', Rule::in(Task::STATUSES)],
            'due_date'    => ['nullable', 'date'],
        ];
    }
}
