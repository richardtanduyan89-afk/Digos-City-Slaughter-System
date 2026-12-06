<?php

use App\Http\Controllers\AdminPortalController;
use App\Http\Controllers\EmployeePortalController;
use App\Http\Controllers\SuperAdminController;
use App\Http\Controllers\TraineePortalController;
use App\Http\Controllers\TraineeSheetController;
use App\Http\Controllers\UserPortalController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/', function (Request $request) {
    if (! auth()->check()) {
        return redirect()->route('login');
    }

    $user = $request->user();

    if ($user && ($user->hasRole('Super Admin') || $user->role === 'Super Admin')) {
        return redirect()->route('dashboard');
    }

    if ($user && ($user->hasRole('Admin') || $user->role === 'Admin')) {
        return redirect()->route('admin.index');
    }

    if ($user && ($user->hasRole('Employee') || $user->role === 'Employee')) {
        return redirect()->route('employee.index');
    }

    if ($user && ($user->hasRole('Trainee') || $user->role === 'Trainee')) {
        return redirect()->route('trainee.index');
    }

    return redirect()->route('portal.index');
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    // Super Admin Dashboard (auto-redirects Admin -> /admin, Employee -> /employee, Trainee -> /trainee)
    Route::get('dashboard', [SuperAdminController::class, 'index'])->name('dashboard');

    // Dedicated Admin (Meat Inspector / MI) Portal
    Route::get('admin', [AdminPortalController::class, 'index'])->name('admin.index');

    // Dedicated Employee Portal
    Route::get('employee', [EmployeePortalController::class, 'index'])->name('employee.index');

    // Dedicated Trainee Portal
    Route::get('trainee', [TraineePortalController::class, 'index'])->name('trainee.index');

    // Authorized User Portal & Spatie-guarded Module Actions
    Route::prefix('portal')->name('portal.')->group(function () {
        Route::get('/', [UserPortalController::class, 'index'])->name('index');
        Route::post('inspections', [UserPortalController::class, 'storeInspection'])
            ->middleware('permission:inspections.access')
            ->name('inspections.store');
        Route::post('batches', [UserPortalController::class, 'storeBatch'])
            ->middleware('permission:slaughter.access')
            ->name('batches.store');
        Route::post('forms', [UserPortalController::class, 'storeForm'])
            ->middleware('permission:forms.access')
            ->name('forms.store');
        Route::post('forms/{requiredForm}/resubmit', [UserPortalController::class, 'resubmitForm'])
            ->middleware('permission:forms.access')
            ->name('forms.resubmit');
        Route::patch('forms/{requiredForm}/approval', [UserPortalController::class, 'approveForm'])
            ->middleware('permission:forms.approve')
            ->name('forms.approval');
        Route::post('documents', [UserPortalController::class, 'uploadDocument'])
            ->middleware('permission:sbert.access')
            ->name('documents.store');
        Route::patch('password', [UserPortalController::class, 'updateOwnPassword'])
            ->name('password.update');
        Route::post('trainee-sheets', [TraineeSheetController::class, 'upsert'])
            ->name('trainee-sheets.upsert');
    });

    // Super Admin Management & Spatie Access Control Actions
    Route::prefix('super-admin')
        ->name('super-admin.')
        ->middleware('role:Super Admin')
        ->group(function () {
            Route::patch('inspections/{meatInspection}/note', [SuperAdminController::class, 'noteInspection'])->name('inspections.note');
            Route::post('prices', [SuperAdminController::class, 'updatePrices'])->name('prices.update');
            Route::patch('batches/{slaughterBatch}/note', [SuperAdminController::class, 'noteBatch'])->name('batches.note');
            Route::patch('forms/{requiredForm}/approval', [SuperAdminController::class, 'updateFormApproval'])->name('forms.approval');
            Route::post('training', [SuperAdminController::class, 'saveTrainingEvaluation'])->name('training.save');
            Route::post('training/promote', [SuperAdminController::class, 'promoteTrainee'])->name('training.promote');
            Route::post('documents', [SuperAdminController::class, 'uploadDocument'])->name('documents.store');
            Route::post('users', [SuperAdminController::class, 'createUser'])->name('users.store');
            Route::patch('users/{user}/role', [SuperAdminController::class, 'updateUserRole'])->name('users.role');
            Route::patch('users/{user}/permissions', [SuperAdminController::class, 'updateUserPermissions'])->name('users.permissions');
            Route::patch('users/{user}/approval', [SuperAdminController::class, 'updateUserApproval'])->name('users.approval');
            Route::patch('users/{user}/password', [SuperAdminController::class, 'resetUserPassword'])->name('users.password');
        });
});

require __DIR__.'/settings.php';
