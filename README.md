# Task & Category Management App

Laravel 11 REST API (Sanctum token auth, MySQL) + React (Vite, Tailwind CSS, AG Grid) frontend.

## Features
- **API:** categories list, tasks CRUD, filter by `status` / `category_id`, Form Request validation (`StoreTaskRequest`, `UpdateTaskRequest`), consistent JSON (200, 201, 401, 404, 422).
- **Auth:** Laravel Sanctum register / login / logout; all category and task routes are protected.
- **Frontend:** AG Grid task list, status + category filters, create/edit modal, quick "Complete" / status change, delete with confirmation, loading spinner, empty state, field-level 422 errors, disabled submit while saving.
- **Seeder:** 4 categories, 8 sample tasks, demo user.

## Requirements
PHP 8.2+, Composer, MySQL, Node 18+.

## Setup

### 1. Backend
```bash
# from the project root (DB_USER / DB_PASS / DB_NAME are optional env vars)
DB_USER=root DB_PASS= ./setup-backend.sh
cd backend && php artisan serve        # http://127.0.0.1:8000
```
The script runs `composer create-project laravel/laravel backend`, `php artisan install:api` (Sanctum),
copies the files in `laravel-overlay/` into it, writes the MySQL settings to `.env`,
creates the database, then runs `php artisan migrate:fresh --seed`.

> The `laravel-overlay/` folder contains only the project-specific files (migrations, models, controllers,
> form requests, seeder, `routes/api.php`). After running the script, commit the generated `backend/` folder.

**Demo login:** `demo@example.com` / `password123`

### 2. Frontend
```bash
cd frontend
npm install
npm run dev                            # http://localhost:5173
```
Vite proxies `/api` to `http://127.0.0.1:8000`. To use another API URL set `VITE_API_URL`.

## API
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | /api/register | no | Register, returns token |
| POST | /api/login | no | Login, returns token |
| GET | /api/me | yes | Current user |
| POST | /api/logout | yes | Revoke current token |
| GET | /api/categories | yes | All categories |
| GET | /api/tasks?status=&category_id= | yes | Tasks with category, optional filters |
| POST | /api/tasks | yes | Create (201 / 422) |
| PUT | /api/tasks/{id} | yes | Update, partial allowed (200 / 404 / 422) |
| DELETE | /api/tasks/{id} | yes | Delete (200 / 404) |

Send `Accept: application/json` and `Authorization: Bearer <token>`.

## Postman
Import `Task_Manager_API.postman_collection.json`. Run **Login** first, the token is saved automatically to the `token` collection variable.

## Git workflow suggestion
```bash
git init && git add . && git commit -m "feat: Laravel API + React frontend"
```
Use small commits (`feat: migrations`, `feat: task API`, `feat: react grid`, `docs: readme`).
