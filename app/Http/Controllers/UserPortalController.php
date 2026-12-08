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
use App\Services\ComplianceAuditService;
use App\Support\SlaughterhouseAccess;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class UserPortalController extends Controller
{
    public function __construct(
        private readonly ComplianceAuditService $auditService,
    ) {}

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

        if ($user->hasRole('Trainee') || $user->role === 'Trainee') {
            return redirect()->route('trainee.index');
        }

        SlaughterhouseAccess::ensureSeeded();

        $permissions = $user->getAllPermissions()->pluck('name')->values()->all();
        $has = fn (string $perm): bool => in_array($perm, $permissions, true);

        return Inertia::render('user-portal', [
            'grantedPermissions' => $permissions,
            'availableModules' => SlaughterhouseAccess::modules(),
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
                ? RequiredForm::orderByDesc('id')->get()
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
                ? ActivityLog::orderByDesc('id')->get()
                : [],
        ]);
    }

    public function storeInspection(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'record_code' => ['required', 'string', 'max:40', 'unique:meat_inspections,record_code'],
            'record_type' => ['required', Rule::in(['Meat Inspection Record', 'Inspection Report', 'Inspection Form'])],
            'purpose_title' => ['required', 'string', 'max:180'],
            'details' => ['required', 'string', 'max:350'],
        ]);

        $actor = $request->user();
        $code = strtoupper(trim($validated['record_code']));

        MeatInspection::create([
            'record_code' => $code,
            'record_type' => $validated['record_type'],
            'purpose_title' => Str::title(trim($validated['purpose_title'])),
            'details' => trim($validated['details']),
            'encoded_by' => $actor?->name ?? 'Authorized Staff',
            'acknowledgement_status' => 'For Review',
        ]);

        $this->logAction($request, 'Meat Inspection Records', "Encoded inspection {$code} for Super Admin review");

        return back();
    }

    public function storeBatch(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'batch_code' => ['required', 'string', 'max:40', 'unique:slaughter_batches,batch_code'],
            'species' => ['required', Rule::in(['Carabao', 'Cow', 'Pig (>50kg)', 'Pig (<=50kg)', 'Pig', 'Goat'])],
            'head_count' => ['required', 'integer', 'min:1'],
            'weight_kg' => ['required', 'numeric', 'min:1'],
            'slaughter_date' => ['required', 'string', 'max:40'],
        ]);

        $code = strtoupper(trim($validated['batch_code']));

        SlaughterBatch::create([
            'batch_code' => $code,
            'species' => $validated['species'],
            'head_count' => (int) $validated['head_count'],
            'weight_kg' => $validated['weight_kg'],
            'slaughter_date' => trim($validated['slaughter_date']),
            'acknowledgement_status' => 'For Review',
        ]);

        $this->logAction($request, 'Slaughterhouse Records', "Encoded slaughter batch {$code} ({$validated['head_count']} {$validated['species']} heads)");

        return back();
    }

    public function storeForm(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'form_code' => ['required', 'string', 'max:40', 'unique:required_forms,form_code'],
            'title' => ['required', 'string', 'max:180'],
            'due_date' => ['required', 'string', 'max:40'],
            'file' => ['nullable', 'file', 'max:10240'],
        ]);

        $filePath = null;
        if ($request->hasFile('file')) {
            $filePath = $request->file('file')->store('forms', 'public');
        }

        $actor = $request->user();
        $code = strtoupper(trim($validated['form_code']));
        $employeeLabel = $actor
            ? ($actor->role === 'Trainee' ? "{$actor->name} (Trainee)" : $actor->name)
            : 'Authorized Staff';

        $form = RequiredForm::create([
            'form_code' => $code,
            'title' => Str::title(trim($validated['title'])),
            'file_path' => $filePath,
            'employee_name' => $employeeLabel,
            'due_date' => trim($validated['due_date']),
            'status' => 'Submitted',
            'approval_status' => 'Pending',
        ]);

        $this->auditService->notifyFormEvent($form->id, 'submitted', $actor?->name ?? 'Authorized Staff');
        $this->logAction($request, 'Required Employee Forms', "Submitted compliance form {$code}");

        return back();
    }

    public function resubmitForm(Request $request, RequiredForm $requiredForm): RedirectResponse
    {
        $validated = $request->validate([
            'file' => ['nullable', 'file', 'max:10240'],
            'due_date' => ['nullable', 'string', 'max:40'],
        ]);

        $updates = [
            'status' => 'Submitted',
            'approval_status' => 'Pending',
            'approved_by' => null,
            'approved_at' => null,
            'remarks' => null,
            'due_date' => trim($validated['due_date'] ?? '') ?: now()->format('d M Y'),
        ];

        if ($request->hasFile('file')) {
            $updates['file_path'] = $request->file('file')->store('forms', 'public');
        }

        $requiredForm->update($updates);

        $this->logAction($request, 'Required Employee Forms', "Resubmitted compliance form {$requiredForm->form_code} for MI review");

        return back();
    }

    public function approveForm(Request $request, RequiredForm $requiredForm): RedirectResponse
    {
        $validated = $request->validate([
            'approval_status' => ['required', Rule::in(['Approved', 'Not Approved'])],
            'remarks' => ['nullable', 'string', 'max:300'],
        ]);

        $actor = $request->user();
        $reviewerName = $actor ? "{$actor->name} (MI)" : 'Meat Inspector (MI)';

        $requiredForm->update([
            'approval_status' => $validated['approval_status'],
            'approved_by' => $reviewerName,
            'approved_at' => now(),
            'remarks' => trim($validated['remarks'] ?? '') ?: null,
        ]);

        $this->auditService->notifyFormEvent(
            $requiredForm->id,
            strtolower($validated['approval_status']),
            $reviewerName,
        );

        $this->logAction(
            $request,
            'Required Employee Forms',
            "Set {$requiredForm->form_code} to {$validated['approval_status']} as Meat Inspector",
        );

        return back();
    }

    public function updateOwnPassword(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'current_password' => ['required', 'string'],
            'password' => ['required', 'string', 'min:4', 'confirmed'],
        ]);

        $actor = $request->user();
        if (! $actor || ! Hash::check($validated['current_password'], $actor->password)) {
            throw ValidationException::withMessages([
                'current_password' => 'Current password is incorrect.',
            ]);
        }

        $actor->update([
            'password' => Hash::make($validated['password']),
        ]);

        $this->logAction($request, 'Account Security', 'Updated own account password');

        return back();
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
        $code = strtoupper(trim($validated['code']));

        Document::create([
            'code' => $code,
            'title' => $title,
            'module' => $validated['module'],
            'entity' => trim($validated['entity']),
            'status' => $validated['status'],
            'content' => trim($validated['content'] ?? '') ?: "Uploaded {$title} under {$validated['module']} ({$validated['entity']}).",
            'file_path' => $filePath,
        ]);

        $this->logAction($request, 'Upload & SBERT Search', "Uploaded document {$code}: {$title}");

        return back();
    }

    private function logAction(Request $request, string $module, string $activity): void
    {
        if (! $request->user()) {
            return;
        }

        $this->auditService->recordActivity($request, $module, $activity);
    }
}
