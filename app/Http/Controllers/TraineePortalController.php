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

class TraineePortalController extends Controller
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

        if ($user->hasRole('Admin') || $user->role === 'Admin') {
            return redirect()->route('admin.index');
        }

        if ($user->hasRole('Employee') || $user->role === 'Employee') {
            return redirect()->route('employee.index');
        }

        SlaughterhouseAccess::ensureSeeded();

        $permissions = $user->getAllPermissions()->pluck('name')->values()->all();
        $has = fn (string $perm): bool => in_array($perm, $permissions, true);

        $myActivityLogs = ActivityLog::where('user_email', $user->email)
            ->orderByDesc('id')
            ->limit(10)
            ->get();

        $myTrainingRecords = TrainingEvaluation::where('trainee_name', 'like', "%{$user->name}%")
            ->orderBy('id')
            ->get();

        $myTraineeSheet = TraineeSheet::where('user_id', $user->id)
            ->orWhereRaw('LOWER(trainee_name) = ?', [strtolower(trim($user->name))])
            ->first();

        $allForms = RequiredForm::orderByDesc('id')->get();
        $myForms = $allForms
            ->filter(fn (RequiredForm $f) => stripos($f->employee_name, $user->name) !== false)
            ->values();

        return Inertia::render('trainee-portal', [
            'grantedPermissions' => $permissions,
            'availableModules' => SlaughterhouseAccess::modules(),
            'traineeProfile' => [
                'id' => $user->id,
                'employee_code' => 'TRN-'.str_pad((string) $user->id, 4, '0', STR_PAD_LEFT),
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
                'department' => $user->department ?: 'Butchery BASIC, RAT, ATT Training',
                'station' => $user->station ?: 'Dressing Line & Dispatch',
                'work_schedule' => $user->work_schedule ?: 'Shift B · 10:00 AM – 06:00 PM',
                'duty_status' => $user->duty_status ?: 'On Duty',
            ],
            'myTrainingRecords' => $myTrainingRecords,
            'myTraineeSheet' => $myTraineeSheet,
            'myForms' => $myForms,
            'myActivityLogs' => $myActivityLogs,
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
            'requiredForms' => ($has('forms.access') || $has('forms.approve'))
                ? $myForms
                : [],
            'trainingEvaluations' => $has('training.access')
                ? $myTrainingRecords
                : [],
            'documents' => $has('sbert.access')
                ? Document::orderByDesc('id')->get()
                : [],
            'users' => ($has('employees.access') || $has('dashboard.access'))
                ? User::where('id', $user->id)->get([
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
                ? ActivityLog::where('user_email', $user->email)->orderByDesc('id')->limit(100)->get()
                : [],
        ]);
    }
}
