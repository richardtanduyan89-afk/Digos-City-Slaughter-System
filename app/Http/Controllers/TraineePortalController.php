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

        if ($user->role === 'Super Admin') {
            return redirect()->route('dashboard');
        }

        if ($user->role === 'Admin') {
            return redirect()->route('admin.index');
        }

        if ($user->role === 'Employee') {
            return redirect()->route('employee.index');
        }

        $tab = (string) $request->query('tab', 'trainee-dashboard');
        $lazy = fn (array $tabs, callable $loader) => in_array($tab, $tabs, true)
            ? $loader()
            : Inertia::optional($loader);

        $user->loadMissing('permissions');
        $permissions = $user->permissions->pluck('name')->values()->all();
        $has = fn (string $perm): bool => in_array($perm, $permissions, true);

        $loadMyTraining = fn () => TrainingEvaluation::where('trainee_name', 'like', "%{$user->name}%")
            ->orderBy('id')
            ->get();

        $loadMyForms = fn () => RequiredForm::orderByDesc('id')
            ->get()
            ->filter(fn (RequiredForm $f) => stripos($f->employee_name, $user->name) !== false)
            ->values();

        return Inertia::render('trainee-portal', [
            'initialTab' => $tab,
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
            'myTrainingRecords' => $lazy(['trainee-dashboard'], $loadMyTraining),
            'myTraineeSheet' => $lazy(['trainee-sheet'], fn () => TraineeSheet::where('user_id', $user->id)
                ->orWhereRaw('LOWER(trainee_name) = ?', [strtolower(trim($user->name))])
                ->first()),
            'myForms' => $lazy(['trainee-dashboard'], $loadMyForms),
            'myActivityLogs' => $lazy(['trainee-dashboard'], fn () => ActivityLog::where('user_email', $user->email)
                ->orderByDesc('id')
                ->limit(10)
                ->get()),
            'stdrRecords' => $lazy(['stdr'], fn () => $has('dashboard.access')
                ? StdrRecord::orderBy('species')->orderBy('day')->get()
                : []),
            'speciesPrices' => $lazy(['slaughter'], fn () => $has('slaughter.access')
                ? SpeciesPrice::orderBy('id')->get()
                : []),
            'slaughterBatches' => $lazy(['slaughter'], fn () => $has('slaughter.access')
                ? SlaughterBatch::orderByDesc('id')->get()
                : []),
            'meatInspections' => $lazy(['inspections'], fn () => $has('inspections.access')
                ? MeatInspection::orderByDesc('id')->get()
                : []),
            'requiredForms' => $lazy(['forms'], fn () => ($has('forms.access') || $has('forms.approve'))
                ? $loadMyForms()
                : []),
            'trainingEvaluations' => $lazy(['training'], fn () => $has('training.access')
                ? $loadMyTraining()
                : []),
            'documents' => $lazy(['sbert'], fn () => $has('sbert.access')
                ? Document::orderByDesc('id')->get()
                : []),
            'users' => $lazy(['stdr', 'employees'], fn () => ($has('employees.access') || $has('dashboard.access'))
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
                : []),
            'activityLogs' => $lazy(['activity'], fn () => $has('activity.access')
                ? ActivityLog::where('user_email', $user->email)->orderByDesc('id')->limit(100)->get()
                : []),
        ]);
    }
}
