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
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class SuperAdminController extends Controller
{
    public function index(Request $request): Response|RedirectResponse
    {
        $actor = $request->user();
        if ($actor && $actor->role !== 'Super Admin' && ! $actor->hasRole('Super Admin')) {
            if ($actor->role === 'Admin' || $actor->hasRole('Admin')) {
                return redirect()->route('admin.index');
            }

            if ($actor->role === 'Employee' || $actor->hasRole('Employee')) {
                return redirect()->route('employee.index');
            }

            if ($actor->role === 'Trainee' || $actor->hasRole('Trainee')) {
                return redirect()->route('trainee.index');
            }

            return redirect()->route('portal.index');
        }

        $tab = (string) $request->query('tab', 'dashboard');
        $lazy = fn (array $tabs, callable $loader) => in_array($tab, $tabs, true)
            ? $loader()
            : Inertia::optional($loader);

        $loadUsers = function () {
            return User::with(['roles', 'permissions'])
                ->orderBy('id')
                ->get([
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
                ->map(function (User $u): array {
                    return [
                        'id' => $u->id,
                        'name' => $u->name,
                        'email' => $u->email,
                        'role' => $u->role,
                        'department' => $u->department,
                        'approval_status' => $u->approval_status,
                        'station' => $u->station,
                        'work_schedule' => $u->work_schedule,
                        'duty_status' => $u->duty_status,
                        'spatie_roles' => $u->roles->pluck('name')->values()->all(),
                        'permissions' => $u->role === 'Super Admin'
                            ? SlaughterhouseAccess::permissionNames()
                            : $u->permissions->pluck('name')->values()->all(),
                    ];
                });
        };

        $roleDefaults = [];
        foreach (SlaughterhouseAccess::ROLES as $roleName) {
            $roleDefaults[$roleName] = SlaughterhouseAccess::defaultPermissionsForRole($roleName);
        }

        return Inertia::render('dashboard', [
            'initialTab' => $tab,
            'stdrRecords' => $lazy(['dashboard'], fn () => StdrRecord::orderBy('species')->orderBy('day')->get()),
            'speciesPrices' => $lazy(['slaughter'], fn () => SpeciesPrice::orderBy('id')->get()),
            'slaughterBatches' => $lazy(['slaughter'], fn () => SlaughterBatch::orderByDesc('id')->get()),
            'meatInspections' => $lazy(['inspections'], fn () => MeatInspection::orderByDesc('id')->get()),
            'requiredForms' => $lazy(['forms'], fn () => RequiredForm::orderBy('id')->get()),
            'trainingEvaluations' => $lazy(['training'], fn () => TrainingEvaluation::orderBy('trainee_name')->orderBy('id')->get()),
            'traineeSheets' => $lazy(['training'], fn () => TraineeSheet::orderBy('trainee_name')->get()),
            'traineeOptions' => $lazy(['training'], fn () => TraineeSheetController::traineeOptions()),
            'documents' => $lazy(['sbert'], fn () => Document::orderByDesc('id')->get()),
            'users' => $lazy(['dashboard', 'employees', 'users'], $loadUsers),
            'activityLogs' => $lazy(['activity'], fn () => ActivityLog::orderByDesc('id')->limit(100)->get()),
            'availableModules' => SlaughterhouseAccess::modules(),
            'roleDefaults' => $roleDefaults,
        ]);
    }

    public function noteInspection(Request $request, MeatInspection $meatInspection): RedirectResponse
    {
        $meatInspection->update(['acknowledgement_status' => 'Noted']);

        $this->logAction($request, 'Meat Inspection Records', "Marked inspection {$meatInspection->record_code} as Noted");

        return back();
    }

    public function updatePrices(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'prices' => ['required', 'array'],
            'prices.*' => ['required', 'numeric', 'min:0'],
        ]);

        $allowed = ['Carabao', 'Cow', 'Pig (>50kg)', 'Pig (<=50kg)', 'Goat'];

        foreach ($allowed as $species) {
            if (! array_key_exists($species, $validated['prices'])) {
                continue;
            }
            SpeciesPrice::updateOrCreate(
                ['species' => $species],
                ['price_per_katay' => $validated['prices'][$species]]
            );
        }

        SpeciesPrice::where('species', 'Pig')->delete();

        $this->logAction($request, 'Slaughterhouse Records', 'Updated Species Price per Katay rates');

        return back();
    }

    public function noteBatch(Request $request, SlaughterBatch $slaughterBatch): RedirectResponse
    {
        $slaughterBatch->update(['acknowledgement_status' => 'Noted']);

        $this->logAction($request, 'Slaughterhouse Records', "Marked slaughter batch {$slaughterBatch->batch_code} as Noted");

        return back();
    }

    public function updateFormApproval(Request $request, RequiredForm $requiredForm): RedirectResponse
    {
        $validated = $request->validate([
            'approval_status' => ['required', Rule::in(['Approved', 'Not Approved'])],
        ]);

        $requiredForm->update(['approval_status' => $validated['approval_status']]);

        $this->logAction($request, 'Required Employee Forms', "Set {$requiredForm->form_code} to {$validated['approval_status']}");

        return back();
    }

    private const TRAINING_CLASS_ORDER = [
        'BASIC' => 0,
        'RAT' => 1,
        'ATT' => 2,
    ];

    private const NEXT_TRAINING_CLASS = [
        'BASIC' => 'RAT',
        'RAT' => 'ATT',
    ];

    public function saveTrainingEvaluation(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'trainee_name' => ['required', 'string', 'max:120'],
            'training_role' => ['required', Rule::in(['BASIC', 'RAT', 'ATT'])],
            'tissue_test' => ['required', Rule::in(['Pass', 'Failed', 'Pending'])],
            'physical_fitness' => ['nullable', 'string', 'max:30'],
            'kill_floor' => ['nullable', 'string', 'max:30'],
            'grade' => ['nullable', 'string', 'max:30'],
            'enhancement' => ['nullable', 'string', 'max:10'],
            'ielts_tracker' => ['nullable', 'string', 'max:20'],
            'ppt' => ['nullable', 'string', 'max:30'],
            'evaluation' => ['nullable', 'string', 'max:30'],
            'improvement' => ['nullable', 'string', 'max:30'],
            'violation' => ['nullable', 'string', 'max:10'],
            'status' => ['nullable', 'string', 'max:30'],
        ]);

        $traineeName = $validated['trainee_name'];
        $role = $validated['training_role'];

        $activeRecord = TrainingEvaluation::where('trainee_name', $traineeName)
            ->where('is_active_role', true)
            ->first();

        $currentClass = $activeRecord?->training_role ?? 'BASIC';
        $targetOrder = self::TRAINING_CLASS_ORDER[$role];
        $currentOrder = self::TRAINING_CLASS_ORDER[$currentClass];

        if ($activeRecord && $targetOrder > $currentOrder) {
            return back()->withErrors([
                'training_role' => "Promote {$traineeName} from {$currentClass} before recording {$role} evaluations.",
            ]);
        }

        $isCurrentActiveClass = ! $activeRecord || $role === $currentClass;

        if ($isCurrentActiveClass) {
            TrainingEvaluation::where('trainee_name', $traineeName)
                ->where('training_role', '!=', $role)
                ->update(['is_active_role' => false]);
        }

        $existing = TrainingEvaluation::where('trainee_name', $traineeName)
            ->where('training_role', $role)
            ->first();

        $ieltsGrade = null;
        if (in_array($role, ['RAT', 'ATT'], true)) {
            $score = is_numeric($validated['ielts_tracker'] ?? null) ? (float) $validated['ielts_tracker'] : 0;
            $ieltsGrade = $score >= 5 ? 'Pass (5+)' : 'Failed';
        }

        $payload = [
            'is_active_role' => $isCurrentActiveClass,
            'tissue_test' => $validated['tissue_test'],
            'physical_fitness' => $role === 'BASIC' ? ($validated['physical_fitness'] ?? 'Completed') : null,
            'kill_floor' => $role === 'BASIC' ? ($validated['kill_floor'] ?? 'Pass') : null,
            'grade' => $role === 'BASIC' ? ($validated['grade'] ?? 'Pass') : null,
            'enhancement' => $role === 'RAT' ? ($validated['enhancement'] ?? '1') : null,
            'ielts_grade' => $ieltsGrade,
            'ielts_tracker' => in_array($role, ['RAT', 'ATT'], true) ? ($validated['ielts_tracker'] ?? '0') : null,
            'ppt' => $role === 'RAT' ? ($validated['ppt'] ?? 'Qualified') : null,
            'evaluation' => $role === 'RAT' ? ($validated['evaluation'] ?? 'Pass') : null,
            'improvement' => $role === 'ATT' ? ($validated['improvement'] ?? 'Improved') : null,
            'violation' => $role === 'ATT' ? ($validated['violation'] ?? '0') : null,
            'status' => $role === 'ATT' ? ($validated['status'] ?? 'Active') : null,
            'eval_count' => ($existing?->eval_count ?? 0) + 1,
            'last_evaluated' => now()->format('d M Y'),
        ];

        TrainingEvaluation::updateOrCreate(
            ['trainee_name' => $traineeName, 'training_role' => $role],
            $payload
        );

        $this->logAction($request, 'BASIC, RAT, ATT Training', "Saved {$role} evaluation for {$traineeName}");

        return back();
    }

    public function promoteTrainee(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'trainee_name' => ['required', 'string', 'max:120'],
            'tissue_test' => ['nullable', Rule::in(['Pass', 'Failed', 'Pending'])],
            'physical_fitness' => ['nullable', 'string', 'max:30'],
            'kill_floor' => ['nullable', 'string', 'max:30'],
            'grade' => ['nullable', 'string', 'max:30'],
            'enhancement' => ['nullable', 'string', 'max:10'],
            'ielts_tracker' => ['nullable', 'string', 'max:20'],
            'ppt' => ['nullable', 'string', 'max:30'],
            'evaluation' => ['nullable', 'string', 'max:30'],
        ]);

        $traineeName = $validated['trainee_name'];
        $records = TrainingEvaluation::where('trainee_name', $traineeName)->get();

        if ($records->isEmpty()) {
            return back()->withErrors(['trainee_name' => 'Trainee record not found.']);
        }

        $activeRecord = $records->firstWhere('is_active_role', true) ?? $records->first();
        $currentRole = $activeRecord->training_role;
        $nextRole = self::NEXT_TRAINING_CLASS[$currentRole] ?? null;

        if (! $nextRole) {
            return back()->withErrors(['training_role' => "{$traineeName} is already in ATT."]);
        }

        $alreadyPassedInDb = $this->hasPassedTrainingRole($currentRole, [
            'tissue_test' => $activeRecord->tissue_test,
            'physical_fitness' => $activeRecord->physical_fitness,
            'kill_floor' => $activeRecord->kill_floor,
            'grade' => $activeRecord->grade,
            'ielts_tracker' => $activeRecord->ielts_tracker,
            'ppt' => $activeRecord->ppt,
            'evaluation' => $activeRecord->evaluation,
        ]);

        $mergedCandidate = [
            'tissue_test' => $validated['tissue_test'] ?? $activeRecord->tissue_test,
            'physical_fitness' => $validated['physical_fitness'] ?? $activeRecord->physical_fitness,
            'kill_floor' => $validated['kill_floor'] ?? $activeRecord->kill_floor,
            'grade' => $validated['grade'] ?? $activeRecord->grade,
            'enhancement' => $validated['enhancement'] ?? $activeRecord->enhancement,
            'ielts_tracker' => $validated['ielts_tracker'] ?? $activeRecord->ielts_tracker,
            'ppt' => $validated['ppt'] ?? $activeRecord->ppt,
            'evaluation' => $validated['evaluation'] ?? $activeRecord->evaluation,
        ];

        if (! $this->hasPassedTrainingRole($currentRole, $mergedCandidate)) {
            return back()->withErrors([
                'training_role' => "{$traineeName} must pass {$currentRole} training before advancing to {$nextRole}.",
            ]);
        }

        // Persist passing state on current role (only increment eval_count if not previously saved as passing)
        if ($currentRole === 'BASIC') {
            $activeRecord->update([
                'is_active_role' => false,
                'tissue_test' => $mergedCandidate['tissue_test'],
                'physical_fitness' => $mergedCandidate['physical_fitness'],
                'kill_floor' => $mergedCandidate['kill_floor'],
                'grade' => $mergedCandidate['grade'],
                'eval_count' => $alreadyPassedInDb ? max(1, $activeRecord->eval_count) : ($activeRecord->eval_count + 1),
                'last_evaluated' => $alreadyPassedInDb && $activeRecord->last_evaluated
                    ? $activeRecord->last_evaluated
                    : now()->format('d M Y'),
            ]);
        } elseif ($currentRole === 'RAT') {
            $score = is_numeric($mergedCandidate['ielts_tracker'] ?? null) ? (float) $mergedCandidate['ielts_tracker'] : 0;
            $activeRecord->update([
                'is_active_role' => false,
                'tissue_test' => $mergedCandidate['tissue_test'],
                'enhancement' => $mergedCandidate['enhancement'] ?? '1',
                'ielts_tracker' => (string) $mergedCandidate['ielts_tracker'],
                'ielts_grade' => $score >= 5 ? 'Pass (5+)' : 'Failed',
                'ppt' => $mergedCandidate['ppt'],
                'evaluation' => $mergedCandidate['evaluation'],
                'eval_count' => $alreadyPassedInDb ? max(1, $activeRecord->eval_count) : ($activeRecord->eval_count + 1),
                'last_evaluated' => $alreadyPassedInDb && $activeRecord->last_evaluated
                    ? $activeRecord->last_evaluated
                    : now()->format('d M Y'),
            ]);
        }

        TrainingEvaluation::where('trainee_name', $traineeName)
            ->where('training_role', '!=', $nextRole)
            ->update(['is_active_role' => false]);

        $existingNext = TrainingEvaluation::where('trainee_name', $traineeName)
            ->where('training_role', $nextRole)
            ->first();

        if ($existingNext) {
            $existingNext->update(['is_active_role' => true]);
        } elseif ($nextRole === 'RAT') {
            TrainingEvaluation::create([
                'trainee_name' => $traineeName,
                'training_role' => 'RAT',
                'is_active_role' => true,
                'tissue_test' => 'Pending',
                'enhancement' => '1',
                'ielts_tracker' => '0',
                'ielts_grade' => 'Pending',
                'ppt' => 'Pending',
                'evaluation' => 'Pending',
                'eval_count' => 0,
                'last_evaluated' => null,
            ]);
        } else {
            $carriedIelts = (string) ($mergedCandidate['ielts_tracker'] ?? '5');
            $carriedScore = is_numeric($carriedIelts) ? (float) $carriedIelts : 5.0;
            TrainingEvaluation::create([
                'trainee_name' => $traineeName,
                'training_role' => 'ATT',
                'is_active_role' => true,
                'tissue_test' => 'Pending',
                'improvement' => 'Improved',
                'ielts_tracker' => $carriedIelts,
                'ielts_grade' => $carriedScore >= 5 ? 'Pass (5+)' : 'Failed',
                'violation' => '0',
                'status' => 'Active',
                'eval_count' => 0,
                'last_evaluated' => null,
            ]);
        }

        $this->logAction($request, 'BASIC, RAT, ATT Training', "Promoted {$traineeName} from {$currentRole} to {$nextRole}");

        return back();
    }

    private function hasPassedTrainingRole(string $role, array $data): bool
    {
        if (($data['tissue_test'] ?? '') !== 'Pass') {
            return false;
        }

        if ($role === 'BASIC') {
            return ($data['physical_fitness'] ?? '') === 'Completed'
                && ($data['kill_floor'] ?? '') === 'Pass'
                && ($data['grade'] ?? '') === 'Pass';
        }

        if ($role === 'RAT') {
            $score = is_numeric($data['ielts_tracker'] ?? null) ? (float) $data['ielts_tracker'] : 0;

            return $score >= 5
                && ($data['ppt'] ?? '') === 'Qualified'
                && ($data['evaluation'] ?? '') === 'Pass';
        }

        return false;
    }

    public function uploadDocument(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'code' => ['required', 'string', 'max:40', 'unique:documents,code'],
            'title' => ['required', 'string', 'max:255'],
            'module' => ['required', 'string', 'max:100'],
            'entity' => ['required', 'string', 'max:120'],
            'status' => ['required', Rule::in(['Submitted', 'Pending', 'Overdue', 'Missing'])],
            'content' => ['nullable', 'string'],
            'file' => ['nullable', 'file', 'max:10240'],
        ]);

        $filePath = null;
        if ($request->hasFile('file')) {
            $filePath = $request->file('file')->store('documents', 'public');
        }

        $title = Str::title(trim($validated['title']));

        Document::create([
            'code' => strtoupper(trim($validated['code'])),
            'title' => $title,
            'module' => $validated['module'],
            'entity' => trim($validated['entity']),
            'status' => $validated['status'],
            'content' => trim($validated['content'] ?? '') ?: "Uploaded {$title} under {$validated['module']} ({$validated['entity']}).",
            'file_path' => $filePath,
        ]);

        $this->logAction($request, 'Upload & S-BERT Search', "Uploaded document {$validated['code']}: {$title}");

        return back();
    }

    public function createUser(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:160', 'unique:users,email'],
            'password' => ['required', 'string', 'min:4'],
            'role' => ['required', Rule::in(SlaughterhouseAccess::ROLES)],
            'department' => ['required', 'string', 'max:120'],
            'permissions' => ['nullable', 'array'],
            'permissions.*' => ['string', Rule::in(SlaughterhouseAccess::permissionNames())],
        ]);

        $fullName = Str::title(trim($validated['name']));

        $newUser = User::create([
            'name' => $fullName,
            'email' => strtolower(trim($validated['email'])),
            'password' => Hash::make($validated['password']),
            'role' => $validated['role'],
            'department' => trim($validated['department']),
            'approval_status' => 'Approved',
            'station' => $validated['role'] === 'Trainee' ? 'Dressing Line & Dispatch' : 'Slaughter Floor & Sanitation',
            'work_schedule' => $validated['role'] === 'Trainee' ? 'Shift B · 10:00 AM – 06:00 PM' : 'Shift A · 03:00 AM – 11:00 AM',
            'duty_status' => 'On Duty',
            'email_verified_at' => now(),
        ]);

        SlaughterhouseAccess::syncUserAccess(
            $newUser,
            $validated['role'],
            $validated['permissions'] ?? null,
        );

        $this->logAction($request, 'Manage Users & Roles', "Created {$validated['role']} account for {$fullName} with Spatie permissions");

        return back();
    }

    public function updateUserRole(Request $request, User $user): RedirectResponse
    {
        $validated = $request->validate([
            'role' => ['required', Rule::in(SlaughterhouseAccess::ROLES)],
        ]);

        $user->update(['role' => $validated['role']]);
        SlaughterhouseAccess::syncUserAccess($user, $validated['role']);

        $this->logAction($request, 'Manage Users & Roles', "Changed Spatie role of {$user->name} to {$validated['role']}");

        return back();
    }

    public function updateUserPermissions(Request $request, User $user): RedirectResponse
    {
        $validated = $request->validate([
            'permissions' => ['present', 'array'],
            'permissions.*' => ['string', Rule::in(SlaughterhouseAccess::permissionNames())],
        ]);

        SlaughterhouseAccess::syncUserAccess(
            $user,
            $user->role ?: 'Employee',
            $validated['permissions'],
        );

        $count = count($validated['permissions']);
        $this->logAction($request, 'Manage Users & Roles', "Updated Spatie module access for {$user->name} ({$count} modules granted)");

        return back();
    }

    public function updateUserApproval(Request $request, User $user): RedirectResponse
    {
        $validated = $request->validate([
            'approval_status' => ['required', Rule::in(['Approved', 'Not Approved'])],
        ]);

        $user->update(['approval_status' => $validated['approval_status']]);

        $this->logAction($request, 'Manage Users & Roles', "Set {$user->name} account status to {$validated['approval_status']}");

        return back();
    }

    public function resetUserPassword(Request $request, User $user): RedirectResponse
    {
        $validated = $request->validate([
            'password' => ['required', 'string', 'min:4', 'confirmed'],
        ]);

        $user->update([
            'password' => Hash::make($validated['password']),
        ]);

        $this->logAction($request, 'Manage Users & Roles', "Recovered/reset password for {$user->name} ({$user->email})");

        return back();
    }

    private function logAction(Request $request, string $module, string $activity): void
    {
        $actor = $request->user();
        if (! $actor) {
            return;
        }

        ActivityLog::create([
            'user_name' => $actor->name,
            'user_email' => $actor->email,
            'role' => $actor->role ?? 'Super Admin',
            'module' => $module,
            'activity' => $activity,
            'log_date' => now()->format('d M Y'),
            'time_in' => now()->format('h:i A'),
            'time_out' => '— (On Duty)',
            'status' => 'On Duty',
        ]);
    }
}
