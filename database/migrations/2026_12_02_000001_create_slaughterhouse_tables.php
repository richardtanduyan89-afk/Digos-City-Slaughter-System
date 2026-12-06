<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('role')->default('Staff Admin')->after('email');
            $table->string('department')->default('Meat Inspection & Records')->after('role');
            $table->string('approval_status')->default('Approved')->after('department');
            $table->string('station')->nullable()->after('approval_status');
            $table->string('work_schedule')->nullable()->after('station');
            $table->string('duty_status')->default('On Duty')->after('work_schedule');
        });

        Schema::create('stdr_records', function (Blueprint $table) {
            $table->id();
            $table->string('period_label', 20)->default('Oct-26');
            $table->unsignedSmallInteger('period_year')->default(2026);
            $table->unsignedTinyInteger('period_month')->default(10);
            $table->string('species', 30);
            $table->unsignedTinyInteger('day');
            $table->unsignedInteger('heads');
            $table->unsignedInteger('dressed_weight_kg');
            $table->decimal('am_rate', 10, 2);
            $table->decimal('pm_rate', 10, 2);
            $table->decimal('am_fee', 12, 2);
            $table->decimal('pm_fee', 12, 2);
            $table->decimal('total_fee', 12, 2);
            $table->timestamps();
        });

        Schema::create('species_prices', function (Blueprint $table) {
            $table->id();
            $table->string('species', 30)->unique();
            $table->decimal('price_per_katay', 10, 2);
            $table->timestamps();
        });

        Schema::create('slaughter_batches', function (Blueprint $table) {
            $table->id();
            $table->string('batch_code', 30)->unique();
            $table->string('species', 30);
            $table->unsignedInteger('head_count');
            $table->unsignedInteger('weight_kg');
            $table->string('slaughter_date', 30);
            $table->string('acknowledgement_status', 30)->default('For Review');
            $table->timestamps();
        });

        Schema::create('meat_inspections', function (Blueprint $table) {
            $table->id();
            $table->string('record_code', 30)->unique();
            $table->string('record_type', 60);
            $table->string('purpose_title');
            $table->text('details');
            $table->string('encoded_by', 100);
            $table->string('acknowledgement_status', 30)->default('For Review');
            $table->timestamps();
        });

        Schema::create('required_forms', function (Blueprint $table) {
            $table->id();
            $table->string('form_code', 30)->unique();
            $table->string('title');
            $table->string('employee_name', 120);
            $table->string('due_date', 30);
            $table->string('status', 30)->default('Pending');
            $table->string('approval_status', 30)->default('Pending');
            $table->timestamps();
        });

        Schema::create('training_evaluations', function (Blueprint $table) {
            $table->id();
            $table->string('trainee_name', 120);
            $table->string('training_role', 20); // BASIC, RAT, ATT
            $table->boolean('is_active_role')->default(false);
            $table->string('tissue_test', 30)->default('Pending');
            $table->string('physical_fitness', 30)->nullable();
            $table->string('kill_floor', 30)->nullable();
            $table->string('grade', 30)->nullable();
            $table->string('enhancement', 10)->nullable();
            $table->string('ielts_grade', 30)->nullable();
            $table->string('ielts_tracker', 20)->nullable();
            $table->string('ppt', 30)->nullable();
            $table->string('evaluation', 30)->nullable();
            $table->string('improvement', 30)->nullable();
            $table->string('violation', 10)->nullable();
            $table->string('status', 30)->nullable();
            $table->unsignedInteger('eval_count')->default(0);
            $table->string('last_evaluated', 30)->nullable();
            $table->timestamps();
            $table->unique(['trainee_name', 'training_role']);
        });

        Schema::create('documents', function (Blueprint $table) {
            $table->id();
            $table->string('code', 40)->unique();
            $table->string('module', 100);
            $table->string('title');
            $table->string('entity', 120);
            $table->text('content');
            $table->string('status', 30)->default('Submitted');
            $table->string('file_path')->nullable();
            $table->timestamps();
        });

        Schema::create('activity_logs', function (Blueprint $table) {
            $table->id();
            $table->string('user_name', 120);
            $table->string('user_email', 160);
            $table->string('role', 50);
            $table->string('module', 120);
            $table->string('activity');
            $table->string('log_date', 30);
            $table->string('time_in', 30);
            $table->string('time_out', 30)->default('— (On Duty)');
            $table->string('status', 30)->default('On Duty');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('activity_logs');
        Schema::dropIfExists('documents');
        Schema::dropIfExists('training_evaluations');
        Schema::dropIfExists('required_forms');
        Schema::dropIfExists('meat_inspections');
        Schema::dropIfExists('slaughter_batches');
        Schema::dropIfExists('species_prices');
        Schema::dropIfExists('stdr_records');

        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn(['role', 'department', 'approval_status', 'station', 'work_schedule', 'duty_status']);
        });
    }
};
