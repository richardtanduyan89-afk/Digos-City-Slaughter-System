<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TraineeSheet extends Model
{
    protected $fillable = [
        'user_id',
        'trainee_name',
        'time_dates',
        'time_stages',
        'violations',
        'recorded_by',
    ];

    protected $casts = [
        'time_dates' => 'array',
        'time_stages' => 'array',
        'violations' => 'array',
    ];

    /**
     * @return array{baseline: string, attempt_1: string, attempt_2: string, attempt_3: string, remarks: string}
     */
    public static function defaultTimeDates(): array
    {
        return [
            'baseline' => '',
            'attempt_1' => '',
            'attempt_2' => '',
            'attempt_3' => '',
            'remarks' => '',
        ];
    }

    /**
     * @return list<array{key: string, label: string, baseline: string, attempt_1: string, attempt_2: string, attempt_3: string, remarks: string}>
     */
    public static function defaultTimeStages(): array
    {
        return [
            ['key' => 'beheading', 'label' => 'BEHEADING', 'baseline' => '', 'attempt_1' => '', 'attempt_2' => '', 'attempt_3' => '', 'remarks' => ''],
            ['key' => 'feet_testicles', 'label' => 'FEET/TESTICLES REMOVAL', 'baseline' => '', 'attempt_1' => '', 'attempt_2' => '', 'attempt_3' => '', 'remarks' => ''],
            ['key' => 'skinning', 'label' => 'SKINNING', 'baseline' => '', 'attempt_1' => '', 'attempt_2' => '', 'attempt_3' => '', 'remarks' => ''],
            ['key' => 'evisceration', 'label' => 'EVISCERATION', 'baseline' => '', 'attempt_1' => '', 'attempt_2' => '', 'attempt_3' => '', 'remarks' => ''],
            ['key' => 'final_flaying', 'label' => 'FINAL FLAYING', 'baseline' => '', 'attempt_1' => '', 'attempt_2' => '', 'attempt_3' => '', 'remarks' => ''],
        ];
    }

    /**
     * @return array{first: array{violation: string, date: string, issued_by: string}, second: array{violation: string, date: string, issued_by: string}, third: array{violation: string, date: string, issued_by: string}}
     */
    public static function defaultViolations(): array
    {
        return [
            'first' => ['violation' => '', 'date' => '', 'issued_by' => ''],
            'second' => ['violation' => '', 'date' => '', 'issued_by' => ''],
            'third' => ['violation' => '', 'date' => '', 'issued_by' => ''],
        ];
    }
}
