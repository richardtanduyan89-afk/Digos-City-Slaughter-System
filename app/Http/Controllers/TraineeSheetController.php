<?php

namespace App\Http\Controllers;

use App\Exceptions\UnauthorizedModuleException;
use App\Models\TraineeSheet;
use App\Models\TrainingEvaluation;
use App\Models\User;
use App\Services\ComplianceAuditService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class TraineeSheetController extends Controller
{
    public function __construct(
        private readonly ComplianceAuditService $auditService,
    ) {}
    /**
     * Collect all distinct trainee names from registered Trainee users,
     * TrainingEvaluation rows, and existing TraineeSheet rows.
     *
     * @return list<string>
     */
    public static function traineeOptions(): array
    {
        $fromUsers = User::where('role', 'Trainee')->pluck('name')->all();
        $fromEvaluations = TrainingEvaluation::distinct()->pluck('trainee_name')->all();
        $fromSheets = TraineeSheet::distinct()->pluck('trainee_name')->all();

        $merged = array_values(array_unique(array_filter(array_map(
            fn ($name) => trim((string) $name),
            array_merge($fromUsers, $fromEvaluations, $fromSheets)
        ))));

        sort($merged, SORT_NATURAL | SORT_FLAG_CASE);

        return $merged;
    }

    public function upsert(Request $request): RedirectResponse
    {
        $actor = $request->user();
        if (! $actor || (! $actor->hasAnyRole(['Super Admin', 'Admin']) && ! in_array($actor->role, ['Super Admin', 'Admin'], true))) {
            throw new UnauthorizedModuleException(
                'Only Meat Inspectors and Super Admins can record trainee sheets.',
                ['user_id' => $actor?->id, 'role' => $actor?->role],
            );
        }

        $validated = $request->validate([
            'trainee_name' => ['required', 'string', 'max:120'],
            'time_dates' => ['required', 'array'],
            'time_dates.baseline' => ['nullable', 'string', 'max:60'],
            'time_dates.attempt_1' => ['nullable', 'string', 'max:60'],
            'time_dates.attempt_2' => ['nullable', 'string', 'max:60'],
            'time_dates.attempt_3' => ['nullable', 'string', 'max:60'],
            'time_dates.remarks' => ['nullable', 'string', 'max:200'],
            'time_stages' => ['required', 'array', 'min:1'],
            'time_stages.*.key' => ['required', 'string', 'max:40'],
            'time_stages.*.label' => ['required', 'string', 'max:80'],
            'time_stages.*.baseline' => ['nullable', 'string', 'max:40'],
            'time_stages.*.attempt_1' => ['nullable', 'string', 'max:40'],
            'time_stages.*.attempt_2' => ['nullable', 'string', 'max:40'],
            'time_stages.*.attempt_3' => ['nullable', 'string', 'max:40'],
            'time_stages.*.remarks' => ['nullable', 'string', 'max:200'],
            'violations' => ['required', 'array'],
            'violations.first' => ['required', 'array'],
            'violations.first.violation' => ['nullable', 'string', 'max:200'],
            'violations.first.date' => ['nullable', 'string', 'max:60'],
            'violations.first.issued_by' => ['nullable', 'string', 'max:120'],
            'violations.second' => ['required', 'array'],
            'violations.second.violation' => ['nullable', 'string', 'max:200'],
            'violations.second.date' => ['nullable', 'string', 'max:60'],
            'violations.second.issued_by' => ['nullable', 'string', 'max:120'],
            'violations.third' => ['required', 'array'],
            'violations.third.violation' => ['nullable', 'string', 'max:200'],
            'violations.third.date' => ['nullable', 'string', 'max:60'],
            'violations.third.issued_by' => ['nullable', 'string', 'max:120'],
        ]);

        $traineeName = trim($validated['trainee_name']);

        $matchedUser = User::whereRaw('LOWER(name) = ?', [strtolower($traineeName)])->first();

        $timeDates = [
            'baseline' => trim((string) ($validated['time_dates']['baseline'] ?? '')),
            'attempt_1' => trim((string) ($validated['time_dates']['attempt_1'] ?? '')),
            'attempt_2' => trim((string) ($validated['time_dates']['attempt_2'] ?? '')),
            'attempt_3' => trim((string) ($validated['time_dates']['attempt_3'] ?? '')),
            'remarks' => trim((string) ($validated['time_dates']['remarks'] ?? '')),
        ];

        $timeStages = array_map(fn (array $stage): array => [
            'key' => trim((string) $stage['key']),
            'label' => trim((string) $stage['label']),
            'baseline' => trim((string) ($stage['baseline'] ?? '')),
            'attempt_1' => trim((string) ($stage['attempt_1'] ?? '')),
            'attempt_2' => trim((string) ($stage['attempt_2'] ?? '')),
            'attempt_3' => trim((string) ($stage['attempt_3'] ?? '')),
            'remarks' => trim((string) ($stage['remarks'] ?? '')),
        ], $validated['time_stages']);

        $cleanOffense = fn (array $o): array => [
            'violation' => trim((string) ($o['violation'] ?? '')),
            'date' => trim((string) ($o['date'] ?? '')),
            'issued_by' => trim((string) ($o['issued_by'] ?? '')),
        ];

        $violations = [
            'first' => $cleanOffense($validated['violations']['first']),
            'second' => $cleanOffense($validated['violations']['second']),
            'third' => $cleanOffense($validated['violations']['third']),
        ];

        TraineeSheet::updateOrCreate(
            ['trainee_name' => $traineeName],
            [
                'user_id' => $matchedUser?->id,
                'time_dates' => $timeDates,
                'time_stages' => $timeStages,
                'violations' => $violations,
                'recorded_by' => $actor->name,
            ]
        );

        $this->auditService->recordActivity(
            $request,
            'Time Recording & Violations',
            "Updated time recording & violations sheet for {$traineeName}",
        );

        return back();
    }
}
