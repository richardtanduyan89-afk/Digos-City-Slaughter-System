<?php

// Buffer output & hide raw PHP warnings so headers are never broken on Vercel
ini_set('display_errors', '0');
ob_start();

// Ensure writable /tmp storage directories exist for Vercel's read-only filesystem
foreach ([
    '/tmp/storage/framework/views',
    '/tmp/storage/framework/cache/data',
    '/tmp/storage/framework/sessions',
    '/tmp/storage/logs',
] as $dir) {
    if (! is_dir($dir)) {
        @mkdir($dir, 0755, true);
    }
}

// Forward Vercel serverless requests to Laravel's public/index.php
require __DIR__ . '/../public/index.php';
