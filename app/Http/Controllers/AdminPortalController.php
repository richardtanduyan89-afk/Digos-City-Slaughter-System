<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\Document;
use App\Models\MeatInspection;
use App\Models\RequiredForm;
use App\Models\SlaughterBatch;
use App\Models\SpeciesPrice;
use App\Models\StdrRecord;
use App\Models\TraineeSheet;
use App\Models\TrainingEvaluation;
use App\Models\User;
use App\Support\SlaughterhouseAccess;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminPortalController extends Controller
{
    public function index(Request $request): Response|RedirectResponse
    {
        $user = $request->user();
        if (! $user) {
            return redirect()->route('login');
        }

        if ($user->hasRole('Super Admin') || $user->role === 'Super Admin') {
            return redirect()->route('dashboard');
        }

        if ($user->hasRole('Employee') || $user->role === 'Employee') {
            return redirect()->route('employee.index');
        }

        if (! $user->hasRole('Admin') && $user->role !== 'Admin') {
            return redirect()->route('portal.index');
        }

        SlaughterhouseAccess::ensureSeeded();

        $permissions = $user->getAllPermissions()->pluck('name')->values()->all();
        $has = fn (string $perm): bool => in_array($perm, $permissions, true);

        $myActivityLogs = ActivityLog::where('user_email', $user->email)
            ->orderByDesc('id')
            ->limit(10)
            ->get();

        $allForms = RequiredForm::orderByDesc('id')->get();
        $allInspections = MeatInspection::orderByDesc('id')->get();
        $recentBatches = SlaughterBatch::orderByDesc('id')->limit(6)->get();

        return Inertia::render('admin-portal', [
            'grantedPermissions' => $permissions,
            'availableModules' => SlaughterhouseAccess::modules(),
            'adminProfile' => [
                'id' => $user->id,
                'employee_code' => 'MI-'.str_pad((string) $user->id, 4, '0', STR_PAD_LEFT),
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
                'department' => $user->department,
                'station' => $user->station ?: 'Cow & Carabao Line',
                'work_schedule' => $user->work_schedule ?: 'Shift A · 03:00 AM – 11:00 AM',
                'duty_status' => $user->duty_status ?: 'On Duty',
            ],
            'myActivityLogs' => $myActivityLogs,
            'dashboardForms' => $allForms,
            'dashboardInspections' => $allInspections->take(6)->values(),
            'dashboardBatches' => $recentBatches,
            'stdrRecords' => $has('dashboard.access')
                ? StdrRecord::orderBy('species')->orderBy('day')->get()
                : [],
            'speciesPrices' => $has('slaughter.access')
                ? SpeciesPrice::orderBy('id')->get()
                : [],
            'slaughterBatches' => $has('slaughter.access')
                ? SlaughterBatch::orderByDesc('id')->get()
                : [],
            'meatInspections' => $has('inspections.access')
                ? $allInspections
                : [],
            'requiredForms' => ($has('forms.access') || $has('forms.approve'))
                ? $allForms
                : [],
            'trainingEvaluations' => $has('training.access')
                ? TrainingEvaluation::orderBy('trainee_name')->orderBy('id')->get()
                : [],
            'traineeSheets' => TraineeSheet::orderBy('trainee_name')->get(),
            'traineeOptions' => TraineeSheetController::traineeOptions(),
            'documents' => $has('sbert.access')
                ? Document::orderByDesc('id')->get()
                : [],
            'users' => ($has('employees.access') || $has('dashboard.access'))
                ? User::orderBy('id')->get([
                    'id',
                    'name',
                    'email',
                    'role',
                    'department',
                    'approval_status',
                    'station',
                    'work_schedule',
                    'duty_status',
                ])
                : [],
            'activityLogs' => $has('activity.access')
                ? ActivityLog::orderByDesc('id')->limit(100)->get()
                : [],
        ]);
    }
}
