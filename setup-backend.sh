#!/usr/bin/env bash
# Creates a fresh Laravel app in ./backend and applies the project files from ./laravel-overlay
set -e
DB_NAME=${DB_NAME:-task_manager}; DB_USER=${DB_USER:-root}; DB_PASS=${DB_PASS:-}

composer create-project laravel/laravel backend
cd backend
php artisan install:api --no-interaction || true      # installs Laravel Sanctum + routes/api.php
cp -r ../laravel-overlay/. .                           # models, controllers, requests, migrations, seeder, routes

sed -i "s/^DB_CONNECTION=.*/DB_CONNECTION=mysql/; s/^#\? *DB_HOST=.*/DB_HOST=127.0.0.1/; s/^#\? *DB_PORT=.*/DB_PORT=3306/; s/^#\? *DB_DATABASE=.*/DB_DATABASE=$DB_NAME/; s/^#\? *DB_USERNAME=.*/DB_USERNAME=$DB_USER/; s/^#\? *DB_PASSWORD=.*/DB_PASSWORD=$DB_PASS/" .env

mysql -u"$DB_USER" ${DB_PASS:+-p"$DB_PASS"} -e "CREATE DATABASE IF NOT EXISTS \`$DB_NAME\`"
php artisan migrate:fresh --seed
echo "Done. Run: cd backend && php artisan serve"
