import { router } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';
import { ButtonSpinner } from '@/components/ui/button-spinner';
import type {
    TraineeSheet,
    TraineeTimeDates,
    TraineeTimeStage,
    TraineeViolations,
} from '@/components/super-admin/types';

const DEFAULT_DATES: TraineeTimeDates = {
    baseline: '',
    attempt_1: '',
    attempt_2: '',
    attempt_3: '',
    remarks: '',
};

const DEFAULT_STAGES: TraineeTimeStage[] = [
    {
        key: 'beheading',
        label: 'BEHEADING',
        baseline: '',
        attempt_1: '',
        attempt_2: '',
        attempt_3: '',
        remarks: '',
    },
    {
        key: 'feet_testicles',
        label: 'FEET/TESTICLES REMOVAL',
        baseline: '',
        attempt_1: '',
        attempt_2: '',
        attempt_3: '',
        remarks: '',
    },
    {
        key: 'skinning',
        label: 'SKINNING',
        baseline: '',
        attempt_1: '',
        attempt_2: '',
        attempt_3: '',
        remarks: '',
    },
    {
        key: 'evisceration',
        label: 'EVISCERATION',
        baseline: '',
        attempt_1: '',
        attempt_2: '',
        attempt_3: '',
        remarks: '',
    },
    {
        key: 'final_flaying',
        label: 'FINAL FLAYING',
        baseline: '',
        attempt_1: '',
        attempt_2: '',
        attempt_3: '',
        remarks: '',
    },
];

const DEFAULT_VIOLATIONS: TraineeViolations = {
    first: { violation: '', date: '', issued_by: '' },
    second: { violation: '', date: '', issued_by: '' },
    third: { violation: '', date: '', issued_by: '' },
};

function normalizeDates(raw?: Partial<TraineeTimeDates>): TraineeTimeDates {
    return {
        baseline: raw?.baseline ?? '',
        attempt_1: raw?.attempt_1 ?? '',
        attempt_2: raw?.attempt_2 ?? '',
        attempt_3: raw?.attempt_3 ?? '',
        remarks: raw?.remarks ?? '',
    };
}

function normalizeStages(raw?: TraineeTimeStage[]): TraineeTimeStage[] {
    if (!raw || raw.length === 0) {
        return DEFAULT_STAGES.map((s) => ({ ...s }));
    }
    return DEFAULT_STAGES.map((def) => {
        const found = raw.find((r) => r.key === def.key);
        return found ? { ...def, ...found } : { ...def };
    });
}

function normalizeViolations(
    raw?: Partial<TraineeViolations>,
): TraineeViolations {
    return {
        first: { ...DEFAULT_VIOLATIONS.first, ...(raw?.first ?? {}) },
        second: { ...DEFAULT_VIOLATIONS.second, ...(raw?.second ?? {}) },
        third: { ...DEFAULT_VIOLATIONS.third, ...(raw?.third ?? {}) },
    };
}

export function TraineeSheetEditor({
    sheets,
    traineeOptions,
    recorderName,
    embedded = false,
}: {
    sheets: TraineeSheet[];
    traineeOptions: string[];
    recorderName: string;
    embedded?: boolean;
}) {
    const names = useMemo(() => {
        const set = new Set<string>(traineeOptions);
        sheets.forEach((s) => set.add(s.trainee_name));
        return Array.from(set);
    }, [traineeOptions, sheets]);

    const [selectedTrainee, setSelectedTrainee] = useState<string>(
        names[0] ?? 'A. Dela Cruz',
    );
    const [timeDates, setTimeDates] = useState<TraineeTimeDates>(DEFAULT_DATES);
    const [timeStages, setTimeStages] =
        useState<TraineeTimeStage[]>(DEFAULT_STAGES);
    const [violations, setViolations] =
        useState<TraineeViolations>(DEFAULT_VIOLATIONS);
    const [saving, setSaving] = useState(false);
    const [msg, setMsg] = useState('');
    const [err, setErr] = useState('');

    const activeSheet = useMemo(
        () =>
            sheets.find(
                (s) =>
                    s.trainee_name.toLowerCase() ===
                    selectedTrainee.toLowerCase(),
            ) ?? null,
        [sheets, selectedTrainee],
    );

    useEffect(() => {
        if (activeSheet) {
            setTimeDates(normalizeDates(activeSheet.time_dates));
            setTimeStages(normalizeStages(activeSheet.time_stages));
            setViolations(normalizeViolations(activeSheet.violations));
        } else {
            setTimeDates({ ...DEFAULT_DATES });
            setTimeStages(DEFAULT_STAGES.map((s) => ({ ...s })));
            setViolations(normalizeViolations());
        }
        setMsg('');
        setErr('');
    }, [activeSheet, selectedTrainee]);

    const updateStage = (
        index: number,
        field: keyof Omit<TraineeTimeStage, 'key' | 'label'>,
        value: string,
    ) => {
        setTimeStages((prev) =>
            prev.map((row, i) =>
                i === index ? { ...row, [field]: value } : row,
            ),
        );
    };

    const updateViolation = (
        offense: keyof TraineeViolations,
        field: 'violation' | 'date' | 'issued_by',
        value: string,
    ) => {
        setViolations((prev) => ({
            ...prev,
            [offense]: { ...prev[offense], [field]: value },
        }));
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedTrainee.trim()) return;
        setSaving(true);
        setMsg('');
        setErr('');

        router.post(
            '/portal/trainee-sheets',
            {
                trainee_name: selectedTrainee,
                time_dates: timeDates,
                time_stages: timeStages,
                violations,
            },
            {
                preserveScroll: true,
                onSuccess: () =>
                    setMsg(`Saved sheet for ${selectedTrainee}.`),
                onError: (errors) =>
                    setErr(Object.values(errors)[0] || 'Unable to save sheet.'),
                onFinish: () => setSaving(false),
            },
        );
    };

    return (
        <form onSubmit={handleSave} className="flex flex-col gap-4">
            {!embedded && (
                <div className="sa-tab-header">
                    <h2>Time Recording &amp; Violations</h2>
                    <div className="sa-controls-row">
                        <select
                            className="sa-select w-56"
                            aria-label="Select Trainee"
                            value={selectedTrainee}
                            onChange={(e) => setSelectedTrainee(e.target.value)}
                        >
                            {names.map((name) => (
                                <option key={name} value={name}>
                                    {name}
                                </option>
                            ))}
                        </select>
                        <button
                            type="submit"
                            className="sa-btn-dark h-[40px]"
                            disabled={saving}
                        >
                            {saving ? (
                                <>
                                    <ButtonSpinner />
                                    <span>Saving...</span>
                                </>
                            ) : (
                                'Save Sheet'
                            )}
                        </button>
                    </div>
                </div>
            )}

            {embedded && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e4e7ec] bg-[#f8f9fb] px-4 py-3">
                    <div className="flex items-center gap-3">
                        <label
                            htmlFor="ts-trainee-select"
                            className="text-xs font-bold tracking-wide text-[#475467] uppercase"
                        >
                            Trainee
                        </label>
                        <select
                            id="ts-trainee-select"
                            className="sa-select w-56 bg-white"
                            value={selectedTrainee}
                            onChange={(e) => setSelectedTrainee(e.target.value)}
                        >
                            {names.map((name) => (
                                <option key={name} value={name}>
                                    {name}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="flex items-center gap-3">
                        {msg && (
                            <span className="text-xs font-semibold text-[#027a48]">
                                {msg}
                            </span>
                        )}
                        {err && (
                            <span className="text-xs font-semibold text-[#b42318]">
                                {err}
                            </span>
                        )}
                        <button
                            type="submit"
                            className="sa-btn-dark h-[38px]"
                            disabled={saving}
                        >
                            {saving ? (
                                <>
                                    <ButtonSpinner />
                                    <span>Saving...</span>
                                </>
                            ) : (
                                'Save Sheet'
                            )}
                        </button>
                    </div>
                </div>
            )}

            {!embedded && (msg || err) && (
                <div className="flex items-center justify-end gap-3 text-xs">
                    {msg && (
                        <span className="font-semibold text-[#027a48]">
                            {msg}
                        </span>
                    )}
                    {err && (
                        <span className="font-semibold text-[#b42318]">
                            {err}
                        </span>
                    )}
                </div>
            )}

            {/* SECTION A: TIME RECORDING */}
            <div className="sa-module-box flex flex-col gap-3">
                <div className="sa-module-box-header">
                    <h3>A. Time Recording — {selectedTrainee}</h3>
                    {activeSheet?.recorded_by && (
                        <span className="text-xs text-[#667085]">
                            Recorded by{' '}
                            <strong className="text-[#111318]">
                                {activeSheet.recorded_by}
                            </strong>
                        </span>
                    )}
                </div>

                <div className="sa-table-wrap">
                    <table className="sa-table">
                        <thead>
                            <tr>
                                <th className="w-[210px]">Butchery Stage</th>
                                <th>Baseline</th>
                                <th>1st Attempt</th>
                                <th>2nd Attempt</th>
                                <th>3rd Attempt</th>
                                <th>Remarks</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr className="bg-[#f8f9fb]">
                                <td className="font-bold text-[#111318]">
                                    DATE
                                </td>
                                <td>
                                    <input
                                        type="text"
                                        className="sa-input sa-tabular h-[34px] text-xs"
                                        placeholder="14 Nov 2026"
                                        value={timeDates.baseline}
                                        onChange={(e) =>
                                            setTimeDates((d) => ({
                                                ...d,
                                                baseline: e.target.value,
                                            }))
                                        }
                                    />
                                </td>
                                <td>
                                    <input
                                        type="text"
                                        className="sa-input sa-tabular h-[34px] text-xs"
                                        placeholder="18 Nov 2026"
                                        value={timeDates.attempt_1}
                                        onChange={(e) =>
                                            setTimeDates((d) => ({
                                                ...d,
                                                attempt_1: e.target.value,
                                            }))
                                        }
                                    />
                                </td>
                                <td>
                                    <input
                                        type="text"
                                        className="sa-input sa-tabular h-[34px] text-xs"
                                        placeholder="22 Nov 2026"
                                        value={timeDates.attempt_2}
                                        onChange={(e) =>
                                            setTimeDates((d) => ({
                                                ...d,
                                                attempt_2: e.target.value,
                                            }))
                                        }
                                    />
                                </td>
                                <td>
                                    <input
                                        type="text"
                                        className="sa-input sa-tabular h-[34px] text-xs"
                                        placeholder="26 Nov 2026"
                                        value={timeDates.attempt_3}
                                        onChange={(e) =>
                                            setTimeDates((d) => ({
                                                ...d,
                                                attempt_3: e.target.value,
                                            }))
                                        }
                                    />
                                </td>
                                <td>
                                    <input
                                        type="text"
                                        className="sa-input h-[34px] text-xs"
                                        placeholder="Overall remarks"
                                        value={timeDates.remarks}
                                        onChange={(e) =>
                                            setTimeDates((d) => ({
                                                ...d,
                                                remarks: e.target.value,
                                            }))
                                        }
                                    />
                                </td>
                            </tr>
                            {timeStages.map((stage, idx) => (
                                <tr key={stage.key}>
                                    <td className="text-xs font-bold text-[#111318]">
                                        {stage.label}
                                    </td>
                                    <td>
                                        <input
                                            type="text"
                                            className="sa-input sa-tabular h-[34px] text-xs"
                                            placeholder="mm:ss"
                                            value={stage.baseline}
                                            onChange={(e) =>
                                                updateStage(
                                                    idx,
                                                    'baseline',
                                                    e.target.value,
                                                )
                                            }
                                        />
                                    </td>
                                    <td>
                                        <input
                                            type="text"
                                            className="sa-input sa-tabular h-[34px] text-xs"
                                            placeholder="mm:ss"
                                            value={stage.attempt_1}
                                            onChange={(e) =>
                                                updateStage(
                                                    idx,
                                                    'attempt_1',
                                                    e.target.value,
                                                )
                                            }
                                        />
                                    </td>
                                    <td>
                                        <input
                                            type="text"
                                            className="sa-input sa-tabular h-[34px] text-xs"
                                            placeholder="mm:ss"
                                            value={stage.attempt_2}
                                            onChange={(e) =>
                                                updateStage(
                                                    idx,
                                                    'attempt_2',
                                                    e.target.value,
                                                )
                                            }
                                        />
                                    </td>
                                    <td>
                                        <input
                                            type="text"
                                            className="sa-input sa-tabular h-[34px] text-xs"
                                            placeholder="mm:ss"
                                            value={stage.attempt_3}
                                            onChange={(e) =>
                                                updateStage(
                                                    idx,
                                                    'attempt_3',
                                                    e.target.value,
                                                )
                                            }
                                        />
                                    </td>
                                    <td>
                                        <input
                                            type="text"
                                            className="sa-input h-[34px] text-xs"
                                            placeholder="Remarks"
                                            value={stage.remarks}
                                            onChange={(e) =>
                                                updateStage(
                                                    idx,
                                                    'remarks',
                                                    e.target.value,
                                                )
                                            }
                                        />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* SECTION B: VIOLATIONS */}
            <div className="sa-module-box flex flex-col gap-3">
                <div className="sa-module-box-header">
                    <h3>B. Violations — {selectedTrainee}</h3>
                </div>

                <div className="sa-table-wrap">
                    <table className="sa-table">
                        <thead>
                            <tr>
                                <th className="w-[160px]">Field</th>
                                <th>1st Offense</th>
                                <th>2nd Offense</th>
                                <th>3rd Offense</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td className="text-xs font-bold text-[#111318]">
                                    VIOLATION
                                </td>
                                {(['first', 'second', 'third'] as const).map(
                                    (offense) => (
                                        <td key={offense}>
                                            <input
                                                type="text"
                                                className="sa-input h-[34px] text-xs"
                                                placeholder="Violation details"
                                                value={
                                                    violations[offense]
                                                        .violation
                                                }
                                                onChange={(e) =>
                                                    updateViolation(
                                                        offense,
                                                        'violation',
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                        </td>
                                    ),
                                )}
                            </tr>
                            <tr>
                                <td className="text-xs font-bold text-[#111318]">
                                    DATE
                                </td>
                                {(['first', 'second', 'third'] as const).map(
                                    (offense) => (
                                        <td key={offense}>
                                            <input
                                                type="text"
                                                className="sa-input sa-tabular h-[34px] text-xs"
                                                placeholder="06 Dec 2026"
                                                value={violations[offense].date}
                                                onChange={(e) =>
                                                    updateViolation(
                                                        offense,
                                                        'date',
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                        </td>
                                    ),
                                )}
                            </tr>
                            <tr>
                                <td className="text-xs font-bold text-[#111318]">
                                    ISSUED BY
                                </td>
                                {(['first', 'second', 'third'] as const).map(
                                    (offense) => (
                                        <td key={offense}>
                                            <input
                                                type="text"
                                                className="sa-input h-[34px] text-xs"
                                                placeholder={recorderName}
                                                value={
                                                    violations[offense]
                                                        .issued_by
                                                }
                                                onChange={(e) =>
                                                    updateViolation(
                                                        offense,
                                                        'issued_by',
                                                        e.target.value,
                                                    )
                                                }
                                            />
                                        </td>
                                    ),
                                )}
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </form>
    );
}

export function TraineeSheetReadOnly({
    sheet,
    traineeName,
}: {
    sheet: TraineeSheet | null;
    traineeName: string;
}) {
    if (!sheet) {
        return (
            <div className="sa-module-box py-6 text-center text-xs text-[#667085]">
                No time recording or violation sheet recorded for {traineeName}{' '}
                yet.
            </div>
        );
    }

    const dates = normalizeDates(sheet.time_dates);
    const stages = normalizeStages(sheet.time_stages);
    const violations = normalizeViolations(sheet.violations);

    return (
        <div className="flex flex-col gap-4">
            {/* SECTION A: TIME RECORDING */}
            <div className="sa-module-box flex flex-col gap-3">
                <div className="sa-module-box-header">
                    <h3>A. Time Recording — {traineeName}</h3>
                    {sheet.recorded_by && (
                        <span className="text-xs text-[#667085]">
                            Recorded by{' '}
                            <strong className="text-[#111318]">
                                {sheet.recorded_by}
                            </strong>
                        </span>
                    )}
                </div>

                <div className="sa-table-wrap">
                    <table className="sa-table">
                        <thead>
                            <tr>
                                <th className="w-[210px]">Butchery Stage</th>
                                <th>Baseline</th>
                                <th>1st Attempt</th>
                                <th>2nd Attempt</th>
                                <th>3rd Attempt</th>
                                <th>Remarks</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr className="bg-[#f8f9fb]">
                                <td className="text-xs font-bold text-[#111318]">
                                    DATE
                                </td>
                                <td className="sa-tabular text-xs font-semibold">
                                    {dates.baseline || '—'}
                                </td>
                                <td className="sa-tabular text-xs font-semibold">
                                    {dates.attempt_1 || '—'}
                                </td>
                                <td className="sa-tabular text-xs font-semibold">
                                    {dates.attempt_2 || '—'}
                                </td>
                                <td className="sa-tabular text-xs font-semibold">
                                    {dates.attempt_3 || '—'}
                                </td>
                                <td className="text-xs text-[#475467]">
                                    {dates.remarks || '—'}
                                </td>
                            </tr>
                            {stages.map((stage) => (
                                <tr key={stage.key}>
                                    <td className="text-xs font-bold text-[#111318]">
                                        {stage.label}
                                    </td>
                                    <td className="sa-tabular text-xs">
                                        {stage.baseline || '—'}
                                    </td>
                                    <td className="sa-tabular text-xs">
                                        {stage.attempt_1 || '—'}
                                    </td>
                                    <td className="sa-tabular text-xs">
                                        {stage.attempt_2 || '—'}
                                    </td>
                                    <td className="sa-tabular text-xs">
                                        {stage.attempt_3 || '—'}
                                    </td>
                                    <td className="text-xs text-[#475467]">
                                        {stage.remarks || '—'}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* SECTION B: VIOLATIONS */}
            <div className="sa-module-box flex flex-col gap-3">
                <div className="sa-module-box-header">
                    <h3>B. Violations — {traineeName}</h3>
                </div>

                <div className="sa-table-wrap">
                    <table className="sa-table">
                        <thead>
                            <tr>
                                <th className="w-[160px]">Field</th>
                                <th>1st Offense</th>
                                <th>2nd Offense</th>
                                <th>3rd Offense</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td className="text-xs font-bold text-[#111318]">
                                    VIOLATION
                                </td>
                                {(['first', 'second', 'third'] as const).map(
                                    (offense) => (
                                        <td
                                            key={offense}
                                            className={`text-xs ${violations[offense].violation ? 'font-semibold text-[#b42318]' : 'text-[#667085]'}`}
                                        >
                                            {violations[offense].violation ||
                                                '—'}
                                        </td>
                                    ),
                                )}
                            </tr>
                            <tr>
                                <td className="text-xs font-bold text-[#111318]">
                                    DATE
                                </td>
                                {(['first', 'second', 'third'] as const).map(
                                    (offense) => (
                                        <td
                                            key={offense}
                                            className="sa-tabular text-xs"
                                        >
                                            {violations[offense].date || '—'}
                                        </td>
                                    ),
                                )}
                            </tr>
                            <tr>
                                <td className="text-xs font-bold text-[#111318]">
                                    ISSUED BY
                                </td>
                                {(['first', 'second', 'third'] as const).map(
                                    (offense) => (
                                        <td key={offense} className="text-xs">
                                            {violations[offense].issued_by ||
                                                '—'}
                                        </td>
                                    ),
                                )}
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
