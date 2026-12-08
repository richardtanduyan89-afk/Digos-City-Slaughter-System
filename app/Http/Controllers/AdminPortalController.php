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

        $tab = (string) $request->query('tab', 'admin-dashboard');
        $lazy = fn (array $tabs, callable $loader) => in_array($tab, $tabs, true)
            ? $loader()
            : Inertia::optional($loader);

        $user->loadMissing('permissions');
        $permissions = $user->permissions->pluck('name')->values()->all();
        $has = fn (string $perm): bool => in_array($perm, $permissions, true);

        return Inertia::render('admin-portal', [
            'initialTab' => $tab,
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
            'myActivityLogs' => $lazy(['admin-dashboard'], fn () => ActivityLog::where('user_email', $user->email)
                ->orderByDesc('id')
                ->limit(10)
                ->get()),
            'dashboardForms' => $lazy(['admin-dashboard'], fn () => RequiredForm::orderByDesc('id')->get()),
            'dashboardInspections' => $lazy(['admin-dashboard'], fn () => MeatInspection::orderByDesc('id')->limit(6)->get()),
            'dashboardBatches' => $lazy(['admin-dashboard'], fn () => SlaughterBatch::orderByDesc('id')->limit(6)->get()),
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
                ? RequiredForm::orderByDesc('id')->get()
                : []),
            'trainingEvaluations' => $lazy(['training'], fn () => $has('training.access')
                ? TrainingEvaluation::orderBy('trainee_name')->orderBy('id')->get()
                : []),
            'traineeSheets' => $lazy(['trainee-sheets'], fn () => TraineeSheet::orderBy('trainee_name')->get()),
            'traineeOptions' => $lazy(['trainee-sheets'], fn () => TraineeSheetController::traineeOptions()),
            'documents' => $lazy(['sbert'], fn () => $has('sbert.access')
                ? Document::orderByDesc('id')->get()
                : []),
            'users' => $lazy(['stdr', 'employees'], fn () => ($has('employees.access') || $has('dashboard.access'))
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
                : []),
            'activityLogs' => $lazy(['activity'], fn () => $has('activity.access')
                ? ActivityLog::orderByDesc('id')->limit(100)->get()
                : []),
        ]);
    }
}
