<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('required_forms', function (Blueprint $table) {
            $table->string('file_path')->nullable()->after('title');
            $table->string('remarks', 300)->nullable()->after('approved_at');
        });
    }

    public function down(): void
    {
        Schema::table('required_forms', function (Blueprint $table) {
            $table->dropColumn(['file_path', 'remarks']);
        });
    }
};
