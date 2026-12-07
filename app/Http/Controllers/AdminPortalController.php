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

        if ($user->role === 'Super Admin') {
            return redirect()->route('dashboard');
        }

        if ($user->role === 'Employee') {
            return redirect()->route('employee.index');
        }

        if ($user->role === 'Trainee') {
            return redirect()->route('trainee.index');
        }

        if ($user->role !== 'Admin' && ! $user->hasRole('Admin')) {
            return redirect()->route('portal.index');
        }

        $user->loadMissing('permissions');
        $permissions = $user->permissions->pluck('name')->values()->all();
        $has = fn (string $perm): bool => in_array($perm, $permissions, true);

        $myActivityLogs = ActivityLog::where('user_email', $user->email)
            ->orderByDesc('id')
            ->limit(10)
            ->get();

        $allForms = RequiredForm::orderByDesc('id')->get();
        $allInspections = MeatInspection::orderByDesc('id')->get();
        $recentBatches = SlaughterBatch::orderByDesc('id')->limit(6)->get();
        $trainingEvaluations = $has('training.access')
            ? TrainingEvaluation::orderBy('trainee_name')->orderBy('id')->get()
            : collect();
        $traineeSheets = TraineeSheet::orderBy('trainee_name')->get();
        $portalUsers = ($has('employees.access') || $has('dashboard.access'))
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
            : collect();
        $traineeOptions = $portalUsers
            ->where('role', 'Trainee')
            ->pluck('name')
            ->merge($trainingEvaluations->pluck('trainee_name'))
            ->merge($traineeSheets->pluck('trainee_name'))
            ->map(fn ($n) => trim((string) $n))
            ->filter()
            ->unique()
            ->sort(SORT_NATURAL | SORT_FLAG_CASE)
            ->values()
            ->all();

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
            'trainingEvaluations' => $trainingEvaluations,
            'traineeSheets' => $traineeSheets,
            'traineeOptions' => $traineeOptions,
            'documents' => $has('sbert.access')
                ? Document::orderByDesc('id')->get()
                : [],
            'users' => $portalUsers,
            'activityLogs' => $has('activity.access')
                ? ActivityLog::orderByDesc('id')->limit(100)->get()
                : [],
        ]);
    }
}
