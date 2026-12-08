<?php

namespace App\Services;

use App\Jobs\ProcessComplianceFormJob;
use App\Jobs\RecordActivityLogJob;
use Illuminate\Http\Request;

class ComplianceAuditService
{
    public function recordActivity(Request $request, string $module, string $activity): void
    {
        $actor = $request->user();
        $payload = [
            'user_name' => $actor?->name ?? 'System',
            'user_email' => $actor?->email ?? 'system@digoscity.gov.ph',
            'role' => $actor?->role ?? 'Staff',
            'module' => $module,
            'activity' => $activity,
            'log_date' => now()->format('d M Y'),
            'time_in' => now()->format('h:i A'),
            'time_out' => '—',
            'status' => 'On Duty',
        ];

        if ($this->isServerless()) {
            RecordActivityLogJob::dispatchSync($payload);

            return;
        }

        RecordActivityLogJob::dispatch($payload);
    }

    public function notifyFormEvent(int $formId, string $eventType, string $actorName): void
    {
        if ($this->isServerless()) {
            ProcessComplianceFormJob::dispatchSync($formId, $eventType, $actorName);

            return;
        }

        ProcessComplianceFormJob::dispatch($formId, $eventType, $actorName);
    }

    private function isServerless(): bool
    {
        return (bool) (isset($_ENV['VERCEL']) || getenv('VERCEL'));
    }
}
