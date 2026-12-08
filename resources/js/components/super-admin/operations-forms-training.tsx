import { router } from '@inertiajs/react';
import { ArrowRight, Check, Lock } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { TraineeSheetEditor } from '@/components/portal/trainee-sheet-module';
import { ButtonSpinner } from '@/components/ui/button-spinner';
import type {
    MeatInspection,
    RequiredForm,
    SlaughterBatch,
    SpeciesPrice,
    TraineeSheet,
    TrainingEvaluation,
} from './types';

function ordinal(n: number): string {
    if (n <= 0) return 'Not Tested';
    const mod100 = n % 100;
    if (mod100 >= 11 && mod100 <= 13) return `${n}th Test`;
    switch (n % 10) {
        case 1:
            return `${n}st Test`;
        case 2:
            return `${n}nd Test`;
        case 3:
            return `${n}rd Test`;
        default:
            return `${n}th Test`;
    }
}

/* ==========================================================================
   MODULE 2: MEAT INSPECTION RECORDS
   ========================================================================== */
export function MeatInspectionsModule({
    inspections,
}: {
    inspections: MeatInspection[];
}) {
    const [search, setSearch] = useState('');
    const [busyId, setBusyId] = useState<number | null>(null);

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return inspections;
        return inspections.filter((item) =>
            [
                item.record_code,
                item.record_type,
                item.purpose_title,
                item.details,
                item.encoded_by,
                item.acknowledgement_status,
            ]
                .join(' ')
                .toLowerCase()
                .includes(q),
        );
    }, [inspections, search]);

    const handleMarkNoted = (id: number) => {
        setBusyId(id);
        router.patch(
            `/super-admin/inspections/${id}/note`,
            {},
            {
                preserveScroll: true,
                onFinish: () => setBusyId(null),
            },
        );
    };

    return (
        <div className="flex flex-col gap-4">
            <div className="sa-tab-header">
                <h2>Meat Inspection Records</h2>
                <input
                    type="text"
                    className="sa-input max-w-[300px]"
                    placeholder="Search record ID, purpose, or inspector..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            <div className="sa-table-wrap">
                <table className="sa-table">
                    <thead>
                        <tr>
                            <th>Record ID</th>
                            <th>Type</th>
                            <th>Purpose &amp; Inspection Details</th>
                            <th>Encoded By</th>
                            <th>Status</th>
                            <th>Acknowledgement</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map((row) => {
                            const isNoted =
                                row.acknowledgement_status === 'Noted';
                            return (
                                <tr key={row.id}>
                                    <td className="sa-tabular font-bold">
                                        {row.record_code}
                                    </td>
                                    <td>{row.record_type}</td>
                                    <td>
                                        <div className="font-semibold text-[#111318]">
                                            {row.purpose_title}
                                        </div>
                                        <div className="mt-0.5 text-xs text-[#667085]">
                                            {row.details}
                                        </div>
                                    </td>
                                    <td>{row.encoded_by}</td>
                                    <td>
                                        <span
                                            className={`sa-tag ${isNoted ? 'green' : 'blue'}`}
                                        >
                                            {row.acknowledgement_status}
                                        </span>
                                    </td>
                                    <td>
                                        <button
                                            type="button"
                                            className={`sa-btn-note${isNoted ? ' noted' : ''}`}
                                            disabled={
                                                isNoted || busyId === row.id
                                            }
                                            onClick={() =>
                                                handleMarkNoted(row.id)
                                            }
                                        >
                                            {isNoted ? (
                                                <>
                                                    <Check className="h-3.5 w-3.5" />
                                                    <span>Noted</span>
                                                </>
                                            ) : (
                                                <span>Mark as Noted</span>
                                            )}
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                        {filtered.length === 0 && (
                            <tr>
                                <td
                                    colSpan={6}
                                    className="py-8 text-center text-[#667085]"
                                >
                                    No matching meat inspection records found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

/* ==========================================================================
   MODULE 3: SLAUGHTERHOUSE RECORDS & PRICE PER KATAY
   ========================================================================== */
const SPECIES_TIERS = [
    { key: 'Carabao', label: 'Carabao', sub: 'per head', fallback: 500 },
    { key: 'Cow', label: 'Cow', sub: 'per head', fallback: 450 },
    { key: 'Pig (>50kg)', label: 'Pig (>50kg)', sub: 'over 50 kg / head', fallback: 260 },
    { key: 'Pig (<=50kg)', label: 'Pig (≤50kg)', sub: '50 kg & below / head', fallback: 150 },
    { key: 'Goat', label: 'Goat', sub: 'per head', fallback: 150 },
] as const;

function resolveBatchUnitPrice(
    batch: SlaughterBatch,
    priceLookup: Record<string, number>,
): number {
    const key = batch.species.toLowerCase();
    if (priceLookup[key] !== undefined) {
        return priceLookup[key];
    }
    if (key === 'pig' || key === 'hog') {
        const avgWeight =
            Number(batch.weight_kg) / Math.max(1, Number(batch.head_count));
        return avgWeight > 50
            ? (priceLookup['pig (>50kg)'] ?? 260)
            : (priceLookup['pig (<=50kg)'] ?? 150);
    }
    return 0;
}

export function SlaughterhouseModule({
    speciesPrices,
    batches,
}: {
    speciesPrices: SpeciesPrice[];
    batches: SlaughterBatch[];
}) {
    const initialPriceMap = useMemo(() => {
        const map: Record<string, string> = {
            Carabao: '500',
            Cow: '450',
            'Pig (>50kg)': '260',
            'Pig (<=50kg)': '150',
            Goat: '150',
        };
        speciesPrices.forEach((p) => {
            map[p.species] = String(Number(p.price_per_katay));
        });
        return map;
    }, [speciesPrices]);

    const [prices, setPrices] =
        useState<Record<string, string>>(initialPriceMap);
    const [savingPrices, setSavingPrices] = useState(false);
    const [priceSavedMsg, setPriceSavedMsg] = useState('');
    const [busyBatchId, setBusyBatchId] = useState<number | null>(null);
    const [search, setSearch] = useState('');

    useEffect(() => {
        setPrices(initialPriceMap);
    }, [initialPriceMap]);

    const priceLookup = useMemo(() => {
        const map: Record<string, number> = {
            carabao: 500,
            cow: 450,
            'pig (>50kg)': 260,
            'pig (<=50kg)': 150,
            goat: 150,
        };
        speciesPrices.forEach((p) => {
            map[p.species.toLowerCase()] = Number(p.price_per_katay);
        });
        return map;
    }, [speciesPrices]);

    const handleSavePrices = (e: React.FormEvent) => {
        e.preventDefault();
        setSavingPrices(true);
        setPriceSavedMsg('');
        router.post(
            '/super-admin/prices',
            {
                prices: {
                    Carabao: Number(prices.Carabao || 0),
                    Cow: Number(prices.Cow || 0),
                    'Pig (>50kg)': Number(prices['Pig (>50kg)'] || 0),
                    'Pig (<=50kg)': Number(prices['Pig (<=50kg)'] || 0),
                    Goat: Number(prices.Goat || 0),
                },
            },
            {
                preserveScroll: true,
                onSuccess: () => setPriceSavedMsg('Price per Katay saved.'),
                onFinish: () => setSavingPrices(false),
            },
        );
    };

    const handleNoteBatch = (id: number) => {
        setBusyBatchId(id);
        router.patch(
            `/super-admin/batches/${id}/note`,
            {},
            {
                preserveScroll: true,
                onFinish: () => setBusyBatchId(null),
            },
        );
    };

    const filteredBatches = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return batches;
        return batches.filter((b) =>
            [
                b.batch_code,
                b.species,
                b.slaughter_date,
                b.acknowledgement_status,
            ]
                .join(' ')
                .toLowerCase()
                .includes(q),
        );
    }, [batches, search]);

    return (
        <div className="flex flex-col gap-5">
            <div className="sa-tab-header">
                <h2>Slaughterhouse Records &amp; Price per Katay</h2>
            </div>

            {/* PRICE PER KATAY CARDS & EDITOR */}
            <div className="sa-module-box">
                <div className="sa-module-box-header">
                    <h3>Current Species Price per Katay (PHP)</h3>
                    {priceSavedMsg && (
                        <span className="text-xs font-semibold text-[#027a48]">
                            {priceSavedMsg}
                        </span>
                    )}
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                    {SPECIES_TIERS.map((sp) => (
                        <div
                            key={sp.key}
                            className="rounded-xl border border-[#e4e7ec] bg-white p-3.5"
                        >
                            <div className="text-xs font-bold tracking-wide text-[#667085] uppercase">
                                {sp.label}
                            </div>
                            <div className="sa-tabular mt-1 text-xl font-extrabold text-[#111318]">
                                ₱
                                {Number(
                                    priceLookup[sp.key.toLowerCase()] ??
                                        sp.fallback,
                                ).toLocaleString('en-PH', {
                                    minimumFractionDigits: 2,
                                })}
                            </div>
                            <div className="mt-0.5 text-[11px] text-[#667085]">
                                {sp.sub}
                            </div>
                        </div>
                    ))}
                </div>

                <form
                    onSubmit={handleSavePrices}
                    className="grid grid-cols-2 items-end gap-3 pt-1 sm:grid-cols-3 lg:grid-cols-6"
                >
                    {SPECIES_TIERS.map((sp) => (
                        <div className="sa-field" key={sp.key}>
                            <label htmlFor={`price-${sp.key}`}>
                                {sp.label} (₱)
                            </label>
                            <input
                                id={`price-${sp.key}`}
                                type="number"
                                min="0"
                                step="0.01"
                                className="sa-input sa-tabular"
                                value={prices[sp.key] ?? ''}
                                onChange={(e) =>
                                    setPrices((prev) => ({
                                        ...prev,
                                        [sp.key]: e.target.value,
                                    }))
                                }
                                required
                            />
                        </div>
                    ))}
                    <button
                        type="submit"
                        className="sa-btn-dark h-[40px]"
                        disabled={savingPrices}
                    >
                        {savingPrices ? (
                            <>
                                <ButtonSpinner />
                                <span>Saving...</span>
                            </>
                        ) : (
                            'Save Prices'
                        )}
                    </button>
                </form>
            </div>

            {/* BATCH TABLE (NO ADD SLAUGHTER RECORD FORM) */}
            <div className="sa-module-box">
                <div className="sa-module-box-header">
                    <h3>Slaughter Batches (Encoded by Staff Admin)</h3>
                    <input
                        type="text"
                        className="sa-input max-w-[260px]"
                        placeholder="Search batch ID or species..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <div className="sa-table-wrap">
                    <table className="sa-table sa-tabular">
                        <thead>
                            <tr>
                                <th>Batch ID</th>
                                <th>Species</th>
                                <th>Head Count</th>
                                <th>Price per Katay</th>
                                <th>Total Amount</th>
                                <th>Total Weight</th>
                                <th>Date</th>
                                <th>Status</th>
                                <th>Acknowledgement</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredBatches.map((batch) => {
                                const unitPrice = resolveBatchUnitPrice(
                                    batch,
                                    priceLookup,
                                );
                                const totalAmount =
                                    unitPrice * Number(batch.head_count);
                                const isNoted =
                                    batch.acknowledgement_status === 'Noted';
                                return (
                                    <tr key={batch.id}>
                                        <td className="font-bold">
                                            {batch.batch_code}
                                        </td>
                                        <td>{batch.species}</td>
                                        <td>{batch.head_count}</td>
                                        <td>
                                            ₱
                                            {unitPrice.toLocaleString('en-PH', {
                                                minimumFractionDigits: 2,
                                            })}
                                        </td>
                                        <td className="font-bold">
                                            ₱
                                            {totalAmount.toLocaleString(
                                                'en-PH',
                                                { minimumFractionDigits: 2 },
                                            )}
                                        </td>
                                        <td>
                                            {Number(
                                                batch.weight_kg,
                                            ).toLocaleString('en-PH')}{' '}
                                            kg
                                        </td>
                                        <td>{batch.slaughter_date}</td>
                                        <td>
                                            <span
                                                className={`sa-tag ${isNoted ? 'green' : 'blue'}`}
                                            >
                                                {batch.acknowledgement_status}
                                            </span>
                                        </td>
                                        <td>
                                            <button
                                                type="button"
                                                className={`sa-btn-note${isNoted ? ' noted' : ''}`}
                                                disabled={
                                                    isNoted ||
                                                    busyBatchId === batch.id
                                                }
                                                onClick={() =>
                                                    handleNoteBatch(batch.id)
                                                }
                                            >
                                                {isNoted ? (
                                                    <>
                                                        <Check className="h-3.5 w-3.5" />
                                                        <span>Noted</span>
                                                    </>
                                                ) : (
                                                    <span>Mark as Noted</span>
                                                )}
                                            </button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

/* ==========================================================================
   MODULE 4: REQUIRED EMPLOYEE FORMS
   ========================================================================== */
export function RequiredFormsModule({ forms }: { forms: RequiredForm[] }) {
    const [statusFilter, setStatusFilter] = useState<string>('All');
    const [search, setSearch] = useState('');

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        return forms.filter((f) => {
            const matchesStatus =
                statusFilter === 'All' || f.status === statusFilter;
            const matchesQuery =
                !q ||
                [
                    f.form_code,
                    f.title,
                    f.employee_name,
                    f.status,
                    f.approval_status,
                    f.approved_by ?? '',
                ]
                    .join(' ')
                    .toLowerCase()
                    .includes(q);
            return matchesStatus && matchesQuery;
        });
    }, [forms, statusFilter, search]);

    const statusTagClass = (status: string) => {
        switch (status) {
            case 'Submitted':
                return 'green';
            case 'Pending':
                return 'blue';
            case 'Overdue':
                return 'orange';
            case 'Missing':
                return 'red';
            default:
                return 'gray';
        }
    };

    return (
        <div className="flex flex-col gap-4">
            <div className="sa-tab-header">
                <h2>Required &amp; Pending Forms</h2>
                <div className="sa-controls-row">
                    <div className="sa-toggle-group">
                        {[
                            'All',
                            'Submitted',
                            'Pending',
                            'Overdue',
                            'Missing',
                        ].map((st) => (
                            <button
                                key={st}
                                type="button"
                                className={`sa-toggle-btn${statusFilter === st ? ' active' : ''}`}
                                onClick={() => setStatusFilter(st)}
                            >
                                {st}
                            </button>
                        ))}
                    </div>
                    <input
                        type="text"
                        className="sa-input max-w-[240px]"
                        placeholder="Search form or employee..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            <div className="sa-table-wrap">
                <table className="sa-table">
                    <thead>
                        <tr>
                            <th>Form Code</th>
                            <th>Document Title</th>
                            <th>Employee</th>
                            <th>Due Date</th>
                            <th>Submission</th>
                            <th>MI Approval</th>
                            <th>Reviewed By</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map((form) => (
                            <tr key={form.id}>
                                <td className="sa-tabular font-bold">
                                    {form.form_code}
                                </td>
                                <td className="font-semibold">
                                    <div>{form.title}</div>
                                    {form.file_path && (
                                        <a
                                            href={`/storage/${form.file_path}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="mt-0.5 inline-block text-xs font-semibold text-[#0b4399] hover:underline"
                                        >
                                            View File
                                        </a>
                                    )}
                                </td>
                                <td>{form.employee_name}</td>
                                <td className="sa-tabular">{form.due_date}</td>
                                <td>
                                    <span
                                        className={`sa-tag ${statusTagClass(form.status)}`}
                                    >
                                        {form.status}
                                    </span>
                                </td>
                                <td>
                                    <span
                                        className={`sa-tag ${
                                            form.approval_status === 'Approved'
                                                ? 'green'
                                                : form.approval_status ===
                                                    'Not Approved'
                                                  ? 'red'
                                                  : 'gray'
                                        }`}
                                    >
                                        {form.approval_status}
                                    </span>
                                </td>
                                <td className="text-xs font-medium text-[#475467]">
                                    <div>
                                        {form.approved_by || 'Pending MI Review'}
                                    </div>
                                    {form.remarks && (
                                        <div className="mt-0.5 text-[11px] text-[#b42318]">
                                            Note: {form.remarks}
                                        </div>
                                    )}
                                </td>
                            </tr>
                        ))}
                        {filtered.length === 0 && (
                            <tr>
                                <td
                                    colSpan={7}
                                    className="py-8 text-center text-[#667085]"
                                >
                                    No forms match the selected filter.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

/* ==========================================================================
   MODULE 5: BUTCHERY BASIC, RAT, AND ATT TRAINING RECORDS (2-COLUMN SPLIT)
   ========================================================================== */
const ROLE_MEANINGS: Record<'BASIC' | 'RAT' | 'ATT', string> = {
    BASIC: 'Basic Butchery Training',
    RAT: 'Regular Advance Training',
    ATT: 'Advance Trainee for Trade Test',
};

const TRAINING_CLASS_ORDER: Record<'BASIC' | 'RAT' | 'ATT', number> = {
    BASIC: 0,
    RAT: 1,
    ATT: 2,
};

const NEXT_TRAINING_CLASS: Partial<
    Record<'BASIC' | 'RAT' | 'ATT', 'RAT' | 'ATT'>
> = {
    BASIC: 'RAT',
    RAT: 'ATT',
};

function hasRecordPassedRole(record: TrainingEvaluation | null): boolean {
    if (!record || record.tissue_test !== 'Pass') return false;
    if (record.training_role === 'BASIC') {
        return (
            record.physical_fitness === 'Completed' &&
            record.kill_floor === 'Pass' &&
            record.grade === 'Pass'
        );
    }
    if (record.training_role === 'RAT') {
        return (
            Number(record.ielts_tracker ?? 0) >= 5 &&
            record.ppt === 'Qualified' &&
            record.evaluation === 'Pass'
        );
    }
    return false;
}

export function TrainingModule({
    evaluations,
    traineeSheets = [],
    traineeOptions = [],
    recorderName = 'Super Admin',
}: {
    evaluations: TrainingEvaluation[];
    traineeSheets?: TraineeSheet[];
    traineeOptions?: string[];
    recorderName?: string;
}) {
    const [viewMode, setViewMode] = useState<'evaluations' | 'sheets'>(
        'evaluations',
    );
    const roster = useMemo(() => {
        const grouped = new Map<string, TrainingEvaluation[]>();
        evaluations.forEach((ev) => {
            const list = grouped.get(ev.trainee_name) ?? [];
            list.push(ev);
            grouped.set(ev.trainee_name, list);
        });

        return Array.from(grouped.entries()).map(([name, records]) => {
            const active = records.find((r) => r.is_active_role) ?? records[0];
            return { name, active, records };
        });
    }, [evaluations]);

    const [roleFilter, setRoleFilter] = useState<
        'All' | 'BASIC' | 'RAT' | 'ATT'
    >('All');
    const [search, setSearch] = useState('');
    const [selectedName, setSelectedName] = useState<string>(
        roster[0]?.name ?? '',
    );
    const [activeRole, setActiveRole] = useState<'BASIC' | 'RAT' | 'ATT'>(
        roster[0]?.active.training_role ?? 'BASIC',
    );

    // Evaluation form state
    const [tissueTest, setTissueTest] = useState('Pass');
    const [physicalFitness, setPhysicalFitness] = useState('Completed');
    const [killFloor, setKillFloor] = useState('Pass');
    const [grade, setGrade] = useState('Pass');
    const [enhancement, setEnhancement] = useState('1');
    const [ieltsTracker, setIeltsTracker] = useState('6');
    const [ppt, setPpt] = useState('Qualified');
    const [evaluation, setEvaluation] = useState('Pass');
    const [improvement, setImprovement] = useState('Improved');
    const [violation, setViolation] = useState('0');
    const [attStatus, setAttStatus] = useState('Active');
    const [saving, setSaving] = useState(false);
    const [promoting, setPromoting] = useState(false);
    const [savedMsg, setSavedMsg] = useState('');
    const [errorMsg, setErrorMsg] = useState('');

    const filteredRoster = useMemo(() => {
        const q = search.trim().toLowerCase();
        return roster.filter((person) => {
            const matchesRole =
                roleFilter === 'All' ||
                person.active.training_role === roleFilter;
            const matchesQuery = !q || person.name.toLowerCase().includes(q);
            return matchesRole && matchesQuery;
        });
    }, [roster, roleFilter, search]);

    const selectedPerson = useMemo(
        () => roster.find((p) => p.name === selectedName) ?? roster[0],
        [roster, selectedName],
    );

    const currentClass: 'BASIC' | 'RAT' | 'ATT' =
        selectedPerson?.active.training_role ?? 'BASIC';
    const nextClass = NEXT_TRAINING_CLASS[currentClass] ?? null;

    const currentRoleRecord = useMemo(() => {
        if (!selectedPerson) return null;
        return (
            selectedPerson.records.find(
                (r) => r.training_role === activeRole,
            ) ?? null
        );
    }, [selectedPerson, activeRole]);

    // Ensure activeRole never points to a locked higher class when switching trainees
    useEffect(() => {
        if (
            TRAINING_CLASS_ORDER[activeRole] >
            TRAINING_CLASS_ORDER[currentClass]
        ) {
            setActiveRole(currentClass);
        }
    }, [activeRole, currentClass]);

    // Populate form whenever selected person or role changes
    useEffect(() => {
        setErrorMsg('');
        if (currentRoleRecord) {
            setTissueTest(currentRoleRecord.tissue_test || 'Pending');
            setPhysicalFitness(
                currentRoleRecord.physical_fitness || 'Completed',
            );
            setKillFloor(currentRoleRecord.kill_floor || 'Pending');
            setGrade(currentRoleRecord.grade || 'Pending');
            setEnhancement(currentRoleRecord.enhancement || '1');
            setIeltsTracker(
                currentRoleRecord.ielts_tracker &&
                    currentRoleRecord.ielts_tracker !== '0'
                    ? currentRoleRecord.ielts_tracker
                    : currentRoleRecord.eval_count === 0
                      ? '5'
                      : (currentRoleRecord.ielts_tracker ?? '5'),
            );
            setPpt(currentRoleRecord.ppt || 'Pending');
            setEvaluation(currentRoleRecord.evaluation || 'Pending');
            setImprovement(currentRoleRecord.improvement || 'Improved');
            setViolation(currentRoleRecord.violation || '0');
            setAttStatus(currentRoleRecord.status || 'Active');
        } else {
            setTissueTest('Pending');
            setPhysicalFitness('Completed');
            setKillFloor('Pending');
            setGrade('Pending');
            setEnhancement('1');
            setIeltsTracker('5');
            setPpt('Pending');
            setEvaluation('Pending');
            setImprovement('Improved');
            setViolation('0');
            setAttStatus('Active');
        }
    }, [currentRoleRecord, selectedName, activeRole]);

    const handleSelectPerson = (
        name: string,
        defaultRole: 'BASIC' | 'RAT' | 'ATT',
    ) => {
        setSavedMsg('');
        setErrorMsg('');
        setSelectedName(name);
        setActiveRole(defaultRole);
    };

    const computedIeltsGrade =
        Number(ieltsTracker) >= 5 ? 'Pass (5+)' : 'Failed';

    const canPromote = useMemo(() => {
        if (!selectedPerson || !nextClass) return false;
        if (activeRole === currentClass) {
            if (currentClass === 'BASIC') {
                return (
                    tissueTest === 'Pass' &&
                    physicalFitness === 'Completed' &&
                    killFloor === 'Pass' &&
                    grade === 'Pass'
                );
            }
            if (currentClass === 'RAT') {
                return (
                    tissueTest === 'Pass' &&
                    Number(ieltsTracker) >= 5 &&
                    ppt === 'Qualified' &&
                    evaluation === 'Pass'
                );
            }
            return false;
        }
        return hasRecordPassedRole(selectedPerson.active);
    }, [
        selectedPerson,
        nextClass,
        activeRole,
        currentClass,
        tissueTest,
        physicalFitness,
        killFloor,
        grade,
        ieltsTracker,
        ppt,
        evaluation,
    ]);

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedPerson) return;
        setSaving(true);
        setSavedMsg('');
        setErrorMsg('');

        router.post(
            '/super-admin/training',
            {
                trainee_name: selectedPerson.name,
                training_role: activeRole,
                tissue_test: tissueTest,
                physical_fitness: physicalFitness,
                kill_floor: killFloor,
                grade,
                enhancement,
                ielts_tracker: ieltsTracker,
                ppt,
                evaluation,
                improvement,
                violation,
                status: attStatus,
            },
            {
                preserveScroll: true,
                onSuccess: () =>
                    setSavedMsg(
                        `Saved ${activeRole} evaluation for ${selectedPerson.name}.`,
                    ),
                onError: (errors) =>
                    setErrorMsg(
                        Object.values(errors)[0] ||
                            'Unable to save evaluation.',
                    ),
                onFinish: () => setSaving(false),
            },
        );
    };

    const handlePromote = () => {
        if (!selectedPerson || !nextClass || !canPromote) return;
        setPromoting(true);
        setSavedMsg('');
        setErrorMsg('');

        const targetClass = nextClass;
        const fromClass = currentClass;
        const payload =
            activeRole === currentClass
                ? {
                      trainee_name: selectedPerson.name,
                      tissue_test: tissueTest,
                      physical_fitness: physicalFitness,
                      kill_floor: killFloor,
                      grade,
                      enhancement,
                      ielts_tracker: ieltsTracker,
                      ppt,
                      evaluation,
                  }
                : {
                      trainee_name: selectedPerson.name,
                  };

        router.post('/super-admin/training/promote', payload, {
            preserveScroll: true,
            onSuccess: () => {
                setActiveRole(targetClass);
                if (roleFilter !== 'All') {
                    setRoleFilter(targetClass);
                }
                setSavedMsg(
                    `Promoted ${selectedPerson.name} from ${fromClass} to ${targetClass}.`,
                );
            },
            onError: (errors) =>
                setErrorMsg(
                    Object.values(errors)[0] || 'Unable to promote trainee.',
                ),
            onFinish: () => setPromoting(false),
        });
    };

    return (
        <div className="flex min-h-0 flex-1 flex-col gap-3.5">
            <div className="sa-tab-header">
                <h2>
                    {viewMode === 'evaluations'
                        ? 'Butchery BASIC, RAT, and ATT Training Records'
                        : 'Trainee Time Recording & Violations'}
                </h2>
                <div className="sa-toggle-group">
                    <button
                        type="button"
                        className={`sa-toggle-btn${viewMode === 'evaluations' ? ' active' : ''}`}
                        onClick={() => setViewMode('evaluations')}
                    >
                        Track Evaluations
                    </button>
                    <button
                        type="button"
                        className={`sa-toggle-btn${viewMode === 'sheets' ? ' active' : ''}`}
                        onClick={() => setViewMode('sheets')}
                    >
                        Time Recording &amp; Violations
                    </button>
                </div>
            </div>

            {viewMode === 'sheets' ? (
                <TraineeSheetEditor
                    sheets={traineeSheets}
                    traineeOptions={traineeOptions}
                    recorderName={recorderName}
                    embedded
                />
            ) : (
            <div className="sa-training-split">
                {/* LEFT ROSTER COLUMN */}
                <div className="sa-module-box flex h-full min-h-0 flex-col">
                    <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-[#111318]">
                            Trainees &amp; Personnel ({filteredRoster.length})
                        </h3>
                    </div>

                    <div className="grid grid-cols-4 gap-1 rounded-lg bg-[#f2f4f7] p-1">
                        {(['All', 'BASIC', 'RAT', 'ATT'] as const).map((r) => (
                            <button
                                key={r}
                                type="button"
                                className={`rounded-md py-1.5 text-xs font-bold transition ${
                                    roleFilter === r
                                        ? 'bg-white text-[#111318] shadow-xs'
                                        : 'text-[#475467] hover:text-[#111318]'
                                }`}
                                onClick={() => setRoleFilter(r)}
                            >
                                {r}
                            </button>
                        ))}
                    </div>

                    <input
                        type="text"
                        className="sa-input"
                        placeholder="Search trainee or personnel..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pr-0.5">
                        {filteredRoster.map((person) => {
                            const isSelected =
                                selectedPerson?.name === person.name;
                            const badgeStatus =
                                person.active.eval_count === 0
                                    ? 'Pending'
                                    : person.active.grade ||
                                      person.active.evaluation ||
                                      person.active.status ||
                                      'Pending';
                            return (
                                <button
                                    key={person.name}
                                    type="button"
                                    className={`sa-person-item${isSelected ? ' active' : ''}`}
                                    onClick={() =>
                                        handleSelectPerson(
                                            person.name,
                                            person.active.training_role,
                                        )
                                    }
                                >
                                    <div className="min-w-0">
                                        <div
                                            className={`truncate text-sm font-bold ${
                                                isSelected
                                                    ? 'text-white'
                                                    : 'text-[#0b0e14]'
                                            }`}
                                        >
                                            {person.name}
                                        </div>
                                        <div
                                            className={`sa-tabular mt-0.5 text-xs ${
                                                isSelected
                                                    ? 'text-white/75'
                                                    : 'text-[#667085]'
                                            }`}
                                        >
                                            {person.active.training_role} ·{' '}
                                            {ordinal(person.active.eval_count)}
                                        </div>
                                    </div>
                                    <span
                                        className={`sa-tag shrink-0 ${
                                            badgeStatus === 'Pass' ||
                                            badgeStatus === 'Active'
                                                ? 'green'
                                                : badgeStatus === 'Failed' ||
                                                    badgeStatus === 'Inactive'
                                                  ? 'red'
                                                  : 'blue'
                                        }`}
                                    >
                                        {badgeStatus}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* RIGHT EVALUATION WORKSPACE COLUMN */}
                <div className="flex min-h-0 flex-col gap-3.5 overflow-y-auto pr-0.5">
                    {selectedPerson ? (
                        <>
                            {/* EVALUATION FORM CARD */}
                            <form
                                onSubmit={handleSave}
                                className="sa-module-box flex flex-col gap-4"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e4e7ec] pb-3.5">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h3 className="text-lg font-bold text-[#0b0e14]">
                                                {selectedPerson.name}
                                            </h3>
                                            <span className="sa-tag blue">
                                                {currentClass}
                                            </span>
                                        </div>
                                        <div className="sa-tabular mt-0.5 text-xs font-semibold text-[#0b4399]">
                                            {activeRole} —{' '}
                                            {ROLE_MEANINGS[activeRole]} ·{' '}
                                            {ordinal(
                                                currentRoleRecord?.eval_count ??
                                                    0,
                                            )}
                                            {currentRoleRecord?.last_evaluated
                                                ? ` · ${currentRoleRecord.last_evaluated}`
                                                : ''}
                                            {TRAINING_CLASS_ORDER[activeRole] <
                                                TRAINING_CLASS_ORDER[
                                                    currentClass
                                                ] && ' · Passed'}
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2">
                                        <div className="sa-toggle-group">
                                            {(
                                                [
                                                    'BASIC',
                                                    'RAT',
                                                    'ATT',
                                                ] as const
                                            ).map((role) => {
                                                const isLocked =
                                                    TRAINING_CLASS_ORDER[role] >
                                                    TRAINING_CLASS_ORDER[
                                                        currentClass
                                                    ];
                                                const isCompleted =
                                                    TRAINING_CLASS_ORDER[role] <
                                                    TRAINING_CLASS_ORDER[
                                                        currentClass
                                                    ];
                                                return (
                                                    <button
                                                        key={role}
                                                        type="button"
                                                        disabled={isLocked}
                                                        title={
                                                            isLocked
                                                                ? `Locked until promoted to ${role}`
                                                                : `${ROLE_MEANINGS[role]}`
                                                        }
                                                        className={`sa-toggle-btn${activeRole === role ? ' active' : ''}`}
                                                        onClick={() => {
                                                            if (!isLocked) {
                                                                setSavedMsg('');
                                                                setErrorMsg('');
                                                                setActiveRole(
                                                                    role,
                                                                );
                                                            }
                                                        }}
                                                    >
                                                        {isCompleted && (
                                                            <Check className="h-3 w-3 text-[#027a48]" />
                                                        )}
                                                        {isLocked && (
                                                            <Lock className="h-3 w-3" />
                                                        )}
                                                        <span>{role}</span>
                                                    </button>
                                                );
                                            })}
                                        </div>

                                        {nextClass ? (
                                            <button
                                                type="button"
                                                className="sa-btn-promote"
                                                disabled={
                                                    !canPromote ||
                                                    promoting ||
                                                    saving
                                                }
                                                title={
                                                    canPromote
                                                        ? `Promote ${selectedPerson.name} from ${currentClass} to ${nextClass}`
                                                        : `Pass all ${currentClass} requirements to promote to ${nextClass}`
                                                }
                                                onClick={handlePromote}
                                            >
                                                <span>
                                                    {promoting ? (
                                                        <>
                                                            <ButtonSpinner />
                                                            <span>Promoting...</span>
                                                        </>
                                                    ) : (
                                                        `Promote to ${nextClass}`
                                                    )}
                                                </span>
                                                <ArrowRight className="h-3.5 w-3.5" />
                                            </button>
                                        ) : (
                                            <span className="sa-tag green">
                                                ATT Class
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* FORM FIELDS */}
                                <div
                                    className={`grid grid-cols-1 gap-4 ${
                                        activeRole === 'BASIC'
                                            ? 'md:grid-cols-2'
                                            : 'md:grid-cols-2 xl:grid-cols-3'
                                    }`}
                                >
                                    {/* TISSUE TEST (COMMON TO ALL 3) */}
                                    <div className="sa-field">
                                        <label htmlFor="eval-tissue">
                                            Tissue Test
                                        </label>
                                        <select
                                            id="eval-tissue"
                                            className="sa-select"
                                            value={tissueTest}
                                            onChange={(e) =>
                                                setTissueTest(e.target.value)
                                            }
                                        >
                                            <option value="Pass">Pass</option>
                                            <option value="Failed">
                                                Failed
                                            </option>
                                            <option value="Pending">
                                                Pending
                                            </option>
                                        </select>
                                    </div>

                                    {/* BASIC FIELDS */}
                                    {activeRole === 'BASIC' && (
                                        <>
                                            <div className="sa-field">
                                                <label htmlFor="eval-fitness">
                                                    Physical Fitness Test
                                                </label>
                                                <select
                                                    id="eval-fitness"
                                                    className="sa-select"
                                                    value={physicalFitness}
                                                    onChange={(e) =>
                                                        setPhysicalFitness(
                                                            e.target.value,
                                                        )
                                                    }
                                                >
                                                    <option value="Completed">
                                                        Completed
                                                    </option>
                                                    <option value="Incomplete">
                                                        Incomplete
                                                    </option>
                                                </select>
                                            </div>
                                            <div className="sa-field">
                                                <label htmlFor="eval-kill">
                                                    Kill Floor
                                                </label>
                                                <select
                                                    id="eval-kill"
                                                    className="sa-select"
                                                    value={killFloor}
                                                    onChange={(e) =>
                                                        setKillFloor(
                                                            e.target.value,
                                                        )
                                                    }
                                                >
                                                    <option value="Pass">
                                                        Pass
                                                    </option>
                                                    <option value="Failed">
                                                        Failed
                                                    </option>
                                                    <option value="Pending">
                                                        Pending
                                                    </option>
                                                </select>
                                            </div>
                                            <div className="sa-field">
                                                <label htmlFor="eval-grade">
                                                    Grade
                                                </label>
                                                <select
                                                    id="eval-grade"
                                                    className="sa-select"
                                                    value={grade}
                                                    onChange={(e) =>
                                                        setGrade(e.target.value)
                                                    }
                                                >
                                                    <option value="Pass">
                                                        Pass
                                                    </option>
                                                    <option value="Failed">
                                                        Failed
                                                    </option>
                                                    <option value="Pending">
                                                        Pending
                                                    </option>
                                                </select>
                                            </div>
                                        </>
                                    )}

                                    {/* RAT FIELDS */}
                                    {activeRole === 'RAT' && (
                                        <>
                                            <div className="sa-field">
                                                <label htmlFor="eval-enhancement">
                                                    Enhancement
                                                </label>
                                                <select
                                                    id="eval-enhancement"
                                                    className="sa-select"
                                                    value={enhancement}
                                                    onChange={(e) =>
                                                        setEnhancement(
                                                            e.target.value,
                                                        )
                                                    }
                                                >
                                                    <option value="1">1</option>
                                                    <option value="2">2</option>
                                                </select>
                                            </div>
                                            <div className="sa-field">
                                                <label htmlFor="eval-ielts-score">
                                                    IELTS Tracker (Score)
                                                </label>
                                                <input
                                                    id="eval-ielts-score"
                                                    type="number"
                                                    min="0"
                                                    max="9"
                                                    step="0.5"
                                                    className="sa-input sa-tabular"
                                                    value={ieltsTracker}
                                                    onChange={(e) =>
                                                        setIeltsTracker(
                                                            e.target.value,
                                                        )
                                                    }
                                                />
                                            </div>
                                            <div className="sa-field">
                                                <label htmlFor="eval-ielts-grade">
                                                    IELTS Grade (≥ 5)
                                                </label>
                                                <input
                                                    id="eval-ielts-grade"
                                                    type="text"
                                                    className="sa-input bg-[#f2f4f7] font-semibold"
                                                    value={computedIeltsGrade}
                                                    readOnly
                                                />
                                            </div>
                                            <div className="sa-field">
                                                <label htmlFor="eval-ppt">
                                                    PPT (Pre-Tracked Test)
                                                </label>
                                                <select
                                                    id="eval-ppt"
                                                    className="sa-select"
                                                    value={ppt}
                                                    onChange={(e) =>
                                                        setPpt(e.target.value)
                                                    }
                                                >
                                                    <option value="Qualified">
                                                        Qualified
                                                    </option>
                                                    <option value="Unqualified">
                                                        Unqualified
                                                    </option>
                                                    <option value="Pending">
                                                        Pending
                                                    </option>
                                                </select>
                                            </div>
                                            <div className="sa-field">
                                                <label htmlFor="eval-final">
                                                    Evaluation
                                                </label>
                                                <select
                                                    id="eval-final"
                                                    className="sa-select"
                                                    value={evaluation}
                                                    onChange={(e) =>
                                                        setEvaluation(
                                                            e.target.value,
                                                        )
                                                    }
                                                >
                                                    <option value="Pass">
                                                        Pass
                                                    </option>
                                                    <option value="Failed">
                                                        Failed
                                                    </option>
                                                    <option value="Pending">
                                                        Pending
                                                    </option>
                                                </select>
                                            </div>
                                        </>
                                    )}

                                    {/* ATT FIELDS */}
                                    {activeRole === 'ATT' && (
                                        <>
                                            <div className="sa-field">
                                                <label htmlFor="eval-improvement">
                                                    Improvement
                                                </label>
                                                <select
                                                    id="eval-improvement"
                                                    className="sa-select"
                                                    value={improvement}
                                                    onChange={(e) =>
                                                        setImprovement(
                                                            e.target.value,
                                                        )
                                                    }
                                                >
                                                    <option value="Improved">
                                                        Improved
                                                    </option>
                                                    <option value="Declined">
                                                        Declined
                                                    </option>
                                                </select>
                                            </div>
                                            <div className="sa-field">
                                                <label htmlFor="eval-att-ielts">
                                                    IELTS Tracker (Score)
                                                </label>
                                                <input
                                                    id="eval-att-ielts"
                                                    type="number"
                                                    min="0"
                                                    max="9"
                                                    step="0.5"
                                                    className="sa-input sa-tabular"
                                                    value={ieltsTracker}
                                                    onChange={(e) =>
                                                        setIeltsTracker(
                                                            e.target.value,
                                                        )
                                                    }
                                                />
                                            </div>
                                            <div className="sa-field">
                                                <label htmlFor="eval-att-grade">
                                                    IELTS Grade (≥ 5)
                                                </label>
                                                <input
                                                    id="eval-att-grade"
                                                    type="text"
                                                    className="sa-input bg-[#f2f4f7] font-semibold"
                                                    value={computedIeltsGrade}
                                                    readOnly
                                                />
                                            </div>
                                            <div className="sa-field">
                                                <label htmlFor="eval-violation">
                                                    Violation
                                                </label>
                                                <select
                                                    id="eval-violation"
                                                    className="sa-select"
                                                    value={violation}
                                                    onChange={(e) =>
                                                        setViolation(
                                                            e.target.value,
                                                        )
                                                    }
                                                >
                                                    <option value="0">0</option>
                                                    <option value="1">1</option>
                                                    <option value="2">2</option>
                                                    <option value="3">3</option>
                                                </select>
                                            </div>
                                            <div className="sa-field">
                                                <label htmlFor="eval-att-status">
                                                    Status
                                                </label>
                                                <select
                                                    id="eval-att-status"
                                                    className="sa-select"
                                                    value={attStatus}
                                                    onChange={(e) =>
                                                        setAttStatus(
                                                            e.target.value,
                                                        )
                                                    }
                                                >
                                                    <option value="Active">
                                                        Active
                                                    </option>
                                                    <option value="Inactive">
                                                        Inactive
                                                    </option>
                                                </select>
                                            </div>
                                        </>
                                    )}
                                </div>

                                <div className="flex items-center justify-between gap-3 border-t border-[#e4e7ec] pt-3.5">
                                    <span
                                        className={`text-xs font-semibold ${
                                            errorMsg
                                                ? 'text-[#b42318]'
                                                : 'text-[#027a48]'
                                        }`}
                                    >
                                        {errorMsg || savedMsg}
                                    </span>

                                    <button
                                        type="submit"
                                        className="sa-btn-dark px-5 py-2.5"
                                        disabled={saving || promoting}
                                    >
                                        {saving ? (
                                            <>
                                                <ButtonSpinner />
                                                <span>Saving...</span>
                                            </>
                                        ) : (
                                            'Save Evaluation'
                                        )}
                                    </button>
                                </div>
                            </form>

                            {/* TRAINEE TRACK HISTORY TABLE */}
                            <div className="sa-module-box flex flex-1 flex-col gap-3">
                                <div className="sa-module-box-header">
                                    <h3>
                                        Track Evaluation History —{' '}
                                        {selectedPerson.name}
                                    </h3>
                                    <span className="sa-tabular text-xs font-semibold text-[#667085]">
                                        {selectedPerson.records.length}{' '}
                                        {selectedPerson.records.length === 1
                                            ? 'record'
                                            : 'records'}
                                    </span>
                                </div>

                                <div className="sa-table-wrap flex-1">
                                    <table className="sa-table">
                                        <thead>
                                            <tr>
                                                <th>Track</th>
                                                <th>Tissue Test</th>
                                                <th>Criteria &amp; Scores</th>
                                                <th>Attempt</th>
                                                <th>Evaluated</th>
                                                <th>Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {selectedPerson.records
                                                .slice()
                                                .sort(
                                                    (a, b) =>
                                                        TRAINING_CLASS_ORDER[
                                                            a.training_role
                                                        ] -
                                                        TRAINING_CLASS_ORDER[
                                                            b.training_role
                                                        ],
                                                )
                                                .map((rec) => {
                                                    const statusText =
                                                        rec.eval_count === 0
                                                            ? 'Pending'
                                                            : rec.grade ||
                                                              rec.evaluation ||
                                                              rec.status ||
                                                              'Pending';
                                                    return (
                                                        <tr key={rec.id}>
                                                            <td>
                                                                <span
                                                                    className={`sa-tag ${
                                                                        rec.is_active_role
                                                                            ? 'blue'
                                                                            : 'green'
                                                                    }`}
                                                                >
                                                                    {
                                                                        rec.training_role
                                                                    }
                                                                </span>
                                                            </td>
                                                            <td>
                                                                <span
                                                                    className={`sa-tag ${
                                                                        rec.tissue_test ===
                                                                        'Pass'
                                                                            ? 'green'
                                                                            : rec.tissue_test ===
                                                                                'Failed'
                                                                              ? 'red'
                                                                              : 'gray'
                                                                    }`}
                                                                >
                                                                    {
                                                                        rec.tissue_test
                                                                    }
                                                                </span>
                                                            </td>
                                                            <td className="sa-tabular text-xs text-[#475467]">
                                                                {rec.training_role ===
                                                                    'BASIC' && (
                                                                    <span>
                                                                        Fitness:{' '}
                                                                        <strong>
                                                                            {
                                                                                rec.physical_fitness
                                                                            }
                                                                        </strong>{' '}
                                                                        · Kill
                                                                        Floor:{' '}
                                                                        <strong>
                                                                            {
                                                                                rec.kill_floor
                                                                            }
                                                                        </strong>{' '}
                                                                        · Grade:{' '}
                                                                        <strong>
                                                                            {
                                                                                rec.grade
                                                                            }
                                                                        </strong>
                                                                    </span>
                                                                )}
                                                                {rec.training_role ===
                                                                    'RAT' && (
                                                                    <span>
                                                                        Enhancement:{' '}
                                                                        <strong>
                                                                            {
                                                                                rec.enhancement
                                                                            }
                                                                        </strong>{' '}
                                                                        · IELTS:{' '}
                                                                        <strong>
                                                                            {
                                                                                rec.ielts_tracker
                                                                            }{' '}
                                                                            (
                                                                            {
                                                                                rec.ielts_grade
                                                                            }
                                                                            )
                                                                        </strong>{' '}
                                                                        · PPT:{' '}
                                                                        <strong>
                                                                            {
                                                                                rec.ppt
                                                                            }
                                                                        </strong>
                                                                    </span>
                                                                )}
                                                                {rec.training_role ===
                                                                    'ATT' && (
                                                                    <span>
                                                                        Improvement:{' '}
                                                                        <strong>
                                                                            {
                                                                                rec.improvement
                                                                            }
                                                                        </strong>{' '}
                                                                        · IELTS:{' '}
                                                                        <strong>
                                                                            {
                                                                                rec.ielts_tracker
                                                                            }{' '}
                                                                            (
                                                                            {
                                                                                rec.ielts_grade
                                                                            }
                                                                            )
                                                                        </strong>{' '}
                                                                        ·
                                                                        Violations:{' '}
                                                                        <strong>
                                                                            {
                                                                                rec.violation
                                                                            }
                                                                        </strong>
                                                                    </span>
                                                                )}
                                                            </td>
                                                            <td className="sa-tabular font-semibold">
                                                                {ordinal(
                                                                    rec.eval_count,
                                                                )}
                                                            </td>
                                                            <td className="sa-tabular">
                                                                {rec.last_evaluated ||
                                                                    '—'}
                                                            </td>
                                                            <td>
                                                                <span
                                                                    className={`sa-tag ${
                                                                        statusText ===
                                                                            'Pass' ||
                                                                        statusText ===
                                                                            'Active'
                                                                            ? 'green'
                                                                            : statusText ===
                                                                                'Failed' ||
                                                                                statusText ===
                                                                                    'Inactive'
                                                                              ? 'red'
                                                                              : 'blue'
                                                                    }`}
                                                                >
                                                                    {statusText}
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="sa-module-box text-sm text-[#667085]">
                            Select a trainee from the roster.
                        </div>
                    )}
                </div>
            </div>
            )}
        </div>
    );
}
