<?php

namespace App\Http\Controllers;

use App\Models\ActivityLog;
use App\Models\Document;
use App\Models\MeatInspection;
use App\Models\RequiredForm;
use App\Models\SlaughterBatch;
use App\Models\SpeciesPrice;
use App\Models\StdrRecord;
use App\Models\TrainingEvaluation;
use App\Models\User;
use App\Support\SlaughterhouseAccess;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class EmployeePortalController extends Controller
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

        if ($user->role === 'Admin') {
            return redirect()->route('admin.index');
        }

        if ($user->role === 'Trainee') {
            return redirect()->route('trainee.index');
        }

        if ($user->role !== 'Employee' && ! $user->hasRole('Employee')) {
            return redirect()->route('portal.index');
        }

        $user->loadMissing('permissions');
        $permissions = $user->permissions->pluck('name')->values()->all();
        $has = fn (string $perm): bool => in_array($perm, $permissions, true);

        $myActivityLogs = ActivityLog::where('user_email', $user->email)
            ->orderByDesc('id')
            ->limit(10)
            ->get();

        $myForms = RequiredForm::orderByDesc('id')->get();
        $recentBatches = SlaughterBatch::orderByDesc('id')->limit(6)->get();

        return Inertia::render('employee-portal', [
            'grantedPermissions' => $permissions,
            'availableModules' => SlaughterhouseAccess::modules(),
            'employeeProfile' => [
                'id' => $user->id,
                'employee_code' => 'EMP-'.str_pad((string) $user->id, 4, '0', STR_PAD_LEFT),
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
                'department' => $user->department,
                'station' => $user->station ?: 'Slaughter Floor & Sanitation',
                'work_schedule' => $user->work_schedule ?: 'Shift A · 02:30 AM – 10:30 AM',
                'duty_status' => $user->duty_status ?: 'On Duty',
            ],
            'myActivityLogs' => $myActivityLogs,
            'dashboardForms' => $myForms,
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
                ? MeatInspection::orderByDesc('id')->get()
                : [],
            'requiredForms' => $has('forms.access')
                ? $myForms
                : [],
            'trainingEvaluations' => $has('training.access')
                ? TrainingEvaluation::orderBy('trainee_name')->orderBy('id')->get()
                : [],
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
