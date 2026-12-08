import { router } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import { ButtonSpinner } from '@/components/ui/button-spinner';
import type {
    MeatInspection,
    RequiredForm,
    SlaughterBatch,
    SpeciesPrice,
    TrainingEvaluation,
} from '@/components/super-admin/types';

function toTitleCase(input: string): string {
    return input.replace(/\b\w/g, (ch) => ch.toUpperCase());
}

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

export function StaffInspectionsModule({
    inspections,
}: {
    inspections: MeatInspection[];
}) {
    const [search, setSearch] = useState('');
    const [recordCode, setRecordCode] = useState('');
    const [recordType, setRecordType] = useState('Meat Inspection Record');
    const [purposeTitle, setPurposeTitle] = useState('');
    const [details, setDetails] = useState('');
    const [saving, setSaving] = useState(false);
    const [msg, setMsg] = useState('');
    const [err, setErr] = useState('');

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

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setMsg('');
        setErr('');

        router.post(
            '/portal/inspections',
            {
                record_code: recordCode.trim().toUpperCase(),
                record_type: recordType,
                purpose_title: toTitleCase(purposeTitle.trim()),
                details: details.trim(),
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setRecordCode('');
                    setPurposeTitle('');
                    setDetails('');
                    setMsg('Inspection encoded.');
                },
                onError: (errors) => {
                    setErr(Object.values(errors)[0] || 'Unable to save.');
                },
                onFinish: () => setSaving(false),
            },
        );
    };

    return (
        <div className="flex flex-col gap-4">
            <div className="sa-tab-header">
                <h2>Meat Inspection Records</h2>
                <input
                    type="text"
                    className="sa-input max-w-[280px]"
                    placeholder="Search record or inspector..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            <div className="sa-module-box">
                <div className="sa-module-box-header">
                    <h3>New Record</h3>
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
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="grid grid-cols-1 items-end gap-3 md:grid-cols-12"
                >
                    <div className="sa-field md:col-span-2">
                        <label htmlFor="mi-code">Record ID</label>
                        <input
                            id="mi-code"
                            type="text"
                            className="sa-input"
                            placeholder="MIC-2026-885"
                            value={recordCode}
                            onChange={(e) =>
                                setRecordCode(e.target.value.toUpperCase())
                            }
                            required
                        />
                    </div>
                    <div className="sa-field md:col-span-3">
                        <label htmlFor="mi-type">Type</label>
                        <select
                            id="mi-type"
                            className="sa-select"
                            value={recordType}
                            onChange={(e) => setRecordType(e.target.value)}
                        >
                            <option value="Meat Inspection Record">
                                Meat Inspection Record
                            </option>
                            <option value="Inspection Report">
                                Inspection Report
                            </option>
                            <option value="Inspection Form">
                                Inspection Form
                            </option>
                        </select>
                    </div>
                    <div className="sa-field md:col-span-3">
                        <label htmlFor="mi-purpose">Purpose</label>
                        <input
                            id="mi-purpose"
                            type="text"
                            className="sa-input"
                            placeholder="Ante-Mortem Clearance"
                            value={purposeTitle}
                            onChange={(e) =>
                                setPurposeTitle(toTitleCase(e.target.value))
                            }
                            required
                        />
                    </div>
                    <div className="sa-field md:col-span-4">
                        <label htmlFor="mi-details">Details</label>
                        <div className="flex gap-2">
                            <input
                                id="mi-details"
                                type="text"
                                className="sa-input"
                                placeholder="Hog · 50 Head · 4,120 kg"
                                value={details}
                                onChange={(e) => setDetails(e.target.value)}
                                required
                            />
                            <button
                                type="submit"
                                className="sa-btn-dark shrink-0"
                                disabled={saving}
                            >
                                {saving ? (
                                    <>
                                        <ButtonSpinner />
                                        <span>Saving...</span>
                                    </>
                                ) : (
                                    'Save'
                                )}
                            </button>
                        </div>
                    </div>
                </form>
            </div>

            <div className="sa-table-wrap">
                <table className="sa-table">
                    <thead>
                        <tr>
                            <th>Record ID</th>
                            <th>Type</th>
                            <th>Purpose &amp; Details</th>
                            <th>Encoded By</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map((row) => (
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
                                        className={`sa-tag ${
                                            row.acknowledgement_status ===
                                            'Noted'
                                                ? 'green'
                                                : 'blue'
                                        }`}
                                    >
                                        {row.acknowledgement_status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export function StaffSlaughterModule({
    speciesPrices,
    batches,
}: {
    speciesPrices: SpeciesPrice[];
    batches: SlaughterBatch[];
}) {
    const [batchCode, setBatchCode] = useState('');
    const [species, setSpecies] = useState('Pig (>50kg)');
    const [headCount, setHeadCount] = useState('');
    const [weightKg, setWeightKg] = useState('');
    const [slaughterDate, setSlaughterDate] = useState('06 Dec 2026');
    const [saving, setSaving] = useState(false);
    const [msg, setMsg] = useState('');
    const [err, setErr] = useState('');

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

    const resolveUnitPrice = (batch: SlaughterBatch): number => {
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
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setMsg('');
        setErr('');

        router.post(
            '/portal/batches',
            {
                batch_code: batchCode.trim().toUpperCase(),
                species,
                head_count: Number(headCount),
                weight_kg: Number(weightKg),
                slaughter_date: slaughterDate.trim(),
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setBatchCode('');
                    setHeadCount('');
                    setWeightKg('');
                    setMsg('Batch encoded.');
                },
                onError: (errors) => {
                    setErr(Object.values(errors)[0] || 'Unable to save.');
                },
                onFinish: () => setSaving(false),
            },
        );
    };

    return (
        <div className="flex flex-col gap-4">
            <div className="sa-tab-header">
                <h2>Slaughterhouse Records</h2>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                {(
                    [
                        { key: 'Carabao', label: 'Carabao', sub: 'per head' },
                        { key: 'Cow', label: 'Cow', sub: 'per head' },
                        {
                            key: 'Pig (>50kg)',
                            label: 'Pig (>50kg)',
                            sub: 'over 50 kg / head',
                        },
                        {
                            key: 'Pig (<=50kg)',
                            label: 'Pig (≤50kg)',
                            sub: '50 kg & below / head',
                        },
                        { key: 'Goat', label: 'Goat', sub: 'per head' },
                    ] as const
                ).map((sp) => (
                    <div
                        key={sp.key}
                        className="rounded-xl border border-[#e4e7ec] bg-[#f8f9fb] p-3.5"
                    >
                        <div className="text-xs font-bold tracking-wide text-[#667085] uppercase">
                            {sp.label}
                        </div>
                        <div className="sa-tabular mt-1 text-xl font-extrabold text-[#111318]">
                            ₱
                            {Number(
                                priceLookup[sp.key.toLowerCase()] ?? 0,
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

            <div className="sa-module-box">
                <div className="sa-module-box-header">
                    <h3>New Batch</h3>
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
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="grid grid-cols-2 items-end gap-3 md:grid-cols-6"
                >
                    <div className="sa-field">
                        <label htmlFor="sb-code">Batch ID</label>
                        <input
                            id="sb-code"
                            type="text"
                            className="sa-input"
                            placeholder="SLR-105"
                            value={batchCode}
                            onChange={(e) =>
                                setBatchCode(e.target.value.toUpperCase())
                            }
                            required
                        />
                    </div>
                    <div className="sa-field">
                        <label htmlFor="sb-species">Species</label>
                        <select
                            id="sb-species"
                            className="sa-select"
                            value={species}
                            onChange={(e) => setSpecies(e.target.value)}
                        >
                            <option value="Carabao">Carabao</option>
                            <option value="Cow">Cow</option>
                            <option value="Pig (>50kg)">Pig (&gt;50kg)</option>
                            <option value="Pig (<=50kg)">Pig (≤50kg)</option>
                            <option value="Goat">Goat</option>
                        </select>
                    </div>
                    <div className="sa-field">
                        <label htmlFor="sb-heads">Heads</label>
                        <input
                            id="sb-heads"
                            type="number"
                            min={1}
                            className="sa-input sa-tabular"
                            placeholder="40"
                            value={headCount}
                            onChange={(e) => setHeadCount(e.target.value)}
                            required
                        />
                    </div>
                    <div className="sa-field">
                        <label htmlFor="sb-weight">Weight (kg)</label>
                        <input
                            id="sb-weight"
                            type="number"
                            min={1}
                            className="sa-input sa-tabular"
                            placeholder="3200"
                            value={weightKg}
                            onChange={(e) => setWeightKg(e.target.value)}
                            required
                        />
                    </div>
                    <div className="sa-field">
                        <label htmlFor="sb-date">Date</label>
                        <input
                            id="sb-date"
                            type="text"
                            className="sa-input"
                            value={slaughterDate}
                            onChange={(e) => setSlaughterDate(e.target.value)}
                            required
                        />
                    </div>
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
                            'Save Batch'
                        )}
                    </button>
                </form>
            </div>

            <div className="sa-table-wrap">
                <table className="sa-table">
                    <thead>
                        <tr>
                            <th>Batch ID</th>
                            <th>Species</th>
                            <th>Heads</th>
                            <th>Weight (kg)</th>
                            <th>Total Fee</th>
                            <th>Date</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {batches.map((b) => {
                            const rate = resolveUnitPrice(b);
                            const total = rate * b.head_count;
                            return (
                                <tr key={b.id}>
                                    <td className="sa-tabular font-bold">
                                        {b.batch_code}
                                    </td>
                                    <td>{b.species}</td>
                                    <td className="sa-tabular">
                                        {b.head_count.toLocaleString('en-PH')}
                                    </td>
                                    <td className="sa-tabular">
                                        {Number(b.weight_kg).toLocaleString(
                                            'en-PH',
                                        )}{' '}
                                        kg
                                    </td>
                                    <td className="sa-tabular font-bold">
                                        ₱
                                        {total.toLocaleString('en-PH', {
                                            minimumFractionDigits: 2,
                                        })}
                                    </td>
                                    <td className="sa-tabular">
                                        {b.slaughter_date}
                                    </td>
                                    <td>
                                        <span
                                            className={`sa-tag ${
                                                b.acknowledgement_status ===
                                                'Noted'
                                                    ? 'green'
                                                    : 'blue'
                                            }`}
                                        >
                                            {b.acknowledgement_status}
                                        </span>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export function StaffFormsModule({
    forms,
    canApprove = false,
    currentUserName = '',
    onlyOwn = false,
}: {
    forms: RequiredForm[];
    canApprove?: boolean;
    currentUserName?: string;
    onlyOwn?: boolean;
}) {
    const [scope, setScope] = useState<'all' | 'mine'>(
        canApprove && !onlyOwn ? 'all' : 'mine',
    );
    const [formCode, setFormCode] = useState('');
    const [title, setTitle] = useState('');
    const [dueDate, setDueDate] = useState('06 Dec 2026');
    const [file, setFile] = useState<File | null>(null);
    const [saving, setSaving] = useState(false);
    const [busyId, setBusyId] = useState<number | null>(null);
    const [msg, setMsg] = useState('');
    const [err, setErr] = useState('');

    // MI rejection remarks state
    const [rejectTarget, setRejectTarget] = useState<RequiredForm | null>(null);
    const [rejectRemarks, setRejectRemarks] = useState('');

    // Employee resubmission state
    const [resubmitTarget, setResubmitTarget] = useState<RequiredForm | null>(
        null,
    );
    const [resubmitFile, setResubmitFile] = useState<File | null>(null);

    const displayedForms = useMemo(() => {
        if (scope === 'all' || !currentUserName.trim()) return forms;
        const needle = currentUserName.trim().toLowerCase();
        return forms.filter((f) =>
            f.employee_name.toLowerCase().includes(needle),
        );
    }, [forms, scope, currentUserName]);

    const handleApproval = (
        id: number,
        approval_status: 'Approved' | 'Not Approved',
        remarks?: string,
    ) => {
        setBusyId(id);
        router.patch(
            `/portal/forms/${id}/approval`,
            { approval_status, remarks: remarks ?? '' },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setRejectTarget(null);
                    setRejectRemarks('');
                },
                onFinish: () => setBusyId(null),
            },
        );
    };

    const handleResubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!resubmitTarget) return;
        setBusyId(resubmitTarget.id);
        setMsg('');
        setErr('');

        router.post(
            `/portal/forms/${resubmitTarget.id}/resubmit`,
            {
                file: resubmitFile,
                due_date: '06 Dec 2026',
            },
            {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => {
                    setResubmitTarget(null);
                    setResubmitFile(null);
                    setMsg('Form resubmitted for MI review.');
                },
                onError: (errors) => {
                    setErr(Object.values(errors)[0] || 'Unable to resubmit.');
                },
                onFinish: () => setBusyId(null),
            },
        );
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        setMsg('');
        setErr('');

        router.post(
            '/portal/forms',
            {
                form_code: formCode.trim().toUpperCase(),
                title: toTitleCase(title.trim()),
                due_date: dueDate.trim(),
                file,
            },
            {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => {
                    setFormCode('');
                    setTitle('');
                    setFile(null);
                    setMsg('Form submitted.');
                },
                onError: (errors) => {
                    setErr(Object.values(errors)[0] || 'Unable to submit.');
                },
                onFinish: () => setSaving(false),
            },
        );
    };

    return (
        <div className="flex flex-col gap-4">
            <div className="sa-tab-header">
                <h2>Required &amp; Pending Forms</h2>
                {currentUserName && !onlyOwn && (
                    <div className="sa-toggle-group">
                        <button
                            type="button"
                            className={`sa-toggle-btn${scope === 'mine' ? ' active' : ''}`}
                            onClick={() => setScope('mine')}
                        >
                            My Forms
                        </button>
                        <button
                            type="button"
                            className={`sa-toggle-btn${scope === 'all' ? ' active' : ''}`}
                            onClick={() => setScope('all')}
                        >
                            All Forms
                        </button>
                    </div>
                )}
            </div>

            <div className="sa-module-box">
                <div className="sa-module-box-header">
                    <h3>Submit Form</h3>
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
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="grid grid-cols-1 items-end gap-3 md:grid-cols-12"
                >
                    <div className="sa-field md:col-span-2">
                        <label htmlFor="rf-code">Form Code</label>
                        <input
                            id="rf-code"
                            type="text"
                            className="sa-input"
                            placeholder="FRM-15"
                            value={formCode}
                            onChange={(e) =>
                                setFormCode(e.target.value.toUpperCase())
                            }
                            required
                        />
                    </div>
                    <div className="sa-field md:col-span-4">
                        <label htmlFor="rf-title">Title</label>
                        <input
                            id="rf-title"
                            type="text"
                            className="sa-input"
                            placeholder="Slaughter Floor Sanitation Checklist"
                            value={title}
                            onChange={(e) =>
                                setTitle(toTitleCase(e.target.value))
                            }
                            required
                        />
                    </div>
                    <div className="sa-field md:col-span-2">
                        <label htmlFor="rf-due">Date</label>
                        <input
                            id="rf-due"
                            type="text"
                            className="sa-input"
                            value={dueDate}
                            onChange={(e) => setDueDate(e.target.value)}
                            required
                        />
                    </div>
                    <div className="sa-field md:col-span-2">
                        <label htmlFor="rf-file">Attachment</label>
                        <input
                            id="rf-file"
                            type="file"
                            className="sa-input text-xs"
                            onChange={(e) =>
                                setFile(e.target.files?.[0] ?? null)
                            }
                        />
                    </div>
                    <div className="md:col-span-2">
                        <button
                            type="submit"
                            className="sa-btn-dark h-[40px] w-full"
                            disabled={saving}
                        >
                            {saving ? (
                                <>
                                    <ButtonSpinner />
                                    <span>Saving...</span>
                                </>
                            ) : (
                                'Submit'
                            )}
                        </button>
                    </div>
                </form>
            </div>

            {/* MI REJECTION REMARKS BAR */}
            {rejectTarget && canApprove && (
                <div className="sa-module-box border-[#b42318]">
                    <div className="sa-module-box-header">
                        <h3>
                            Not Approve — {rejectTarget.form_code} (
                            {rejectTarget.employee_name})
                        </h3>
                        <button
                            type="button"
                            className="sa-btn-light px-2.5 py-1 text-xs"
                            onClick={() => {
                                setRejectTarget(null);
                                setRejectRemarks('');
                            }}
                        >
                            Cancel
                        </button>
                    </div>
                    <div className="flex flex-wrap items-end gap-3">
                        <div className="sa-field flex-1">
                            <label htmlFor="mi-remarks">MI Remarks</label>
                            <input
                                id="mi-remarks"
                                type="text"
                                className="sa-input"
                                placeholder="Reason for rejection (e.g. Missing sanitation signature)"
                                value={rejectRemarks}
                                onChange={(e) =>
                                    setRejectRemarks(e.target.value)
                                }
                                autoFocus
                            />
                        </div>
                        <button
                            type="button"
                            className="sa-btn-dark h-[40px]"
                            disabled={busyId === rejectTarget.id}
                            onClick={() =>
                                handleApproval(
                                    rejectTarget.id,
                                    'Not Approved',
                                    rejectRemarks,
                                )
                            }
                        >
                            Confirm Not Approve
                        </button>
                    </div>
                </div>
            )}

            {/* EMPLOYEE RESUBMIT BAR */}
            {resubmitTarget && !canApprove && (
                <form
                    onSubmit={handleResubmit}
                    className="sa-module-box border-[#0b4399]"
                >
                    <div className="sa-module-box-header">
                        <h3>
                            Resubmit — {resubmitTarget.form_code} (
                            {resubmitTarget.title})
                        </h3>
                        <button
                            type="button"
                            className="sa-btn-light px-2.5 py-1 text-xs"
                            onClick={() => {
                                setResubmitTarget(null);
                                setResubmitFile(null);
                            }}
                        >
                            Cancel
                        </button>
                    </div>
                    <div className="flex flex-wrap items-end gap-3">
                        <div className="sa-field flex-1">
                            <label htmlFor="resubmit-file">
                                Updated Attachment (Optional)
                            </label>
                            <input
                                id="resubmit-file"
                                type="file"
                                className="sa-input text-xs"
                                onChange={(e) =>
                                    setResubmitFile(
                                        e.target.files?.[0] ?? null,
                                    )
                                }
                            />
                        </div>
                        <button
                            type="submit"
                            className="sa-btn-dark h-[40px]"
                            disabled={busyId === resubmitTarget.id}
                        >
                            Confirm Resubmit
                        </button>
                    </div>
                </form>
            )}

            <div className="sa-table-wrap">
                <table className="sa-table">
                    <thead>
                        <tr>
                            <th>Form Code</th>
                            <th>Title</th>
                            <th>Employee</th>
                            <th>Date</th>
                            <th>Status</th>
                            <th>MI Approval</th>
                            <th>Reviewed By</th>
                            <th>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {displayedForms.map((f) => {
                            const needsResubmit =
                                !canApprove &&
                                (f.approval_status === 'Not Approved' ||
                                    f.status === 'Overdue' ||
                                    f.status === 'Missing');
                            return (
                                <tr key={f.id}>
                                    <td className="sa-tabular font-bold">
                                        {f.form_code}
                                    </td>
                                    <td className="font-semibold">
                                        <div>{f.title}</div>
                                        {f.file_path && (
                                            <a
                                                href={`/storage/${f.file_path}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="mt-0.5 inline-block text-xs font-semibold text-[#0b4399] hover:underline"
                                            >
                                                View File
                                            </a>
                                        )}
                                    </td>
                                    <td>{f.employee_name}</td>
                                    <td className="sa-tabular">{f.due_date}</td>
                                    <td>
                                        <span
                                            className={`sa-tag ${
                                                f.status === 'Submitted'
                                                    ? 'green'
                                                    : f.status === 'Pending'
                                                      ? 'blue'
                                                      : 'red'
                                            }`}
                                        >
                                            {f.status}
                                        </span>
                                    </td>
                                    <td>
                                        <span
                                            className={`sa-tag ${
                                                f.approval_status === 'Approved'
                                                    ? 'green'
                                                    : f.approval_status ===
                                                        'Not Approved'
                                                      ? 'red'
                                                      : 'gray'
                                            }`}
                                        >
                                            {f.approval_status}
                                        </span>
                                    </td>
                                    <td className="text-xs font-medium text-[#475467]">
                                        <div>
                                            {f.approved_by ||
                                                'Pending MI Review'}
                                        </div>
                                        {f.remarks && (
                                            <div className="mt-0.5 text-[11px] text-[#b42318]">
                                                Note: {f.remarks}
                                            </div>
                                        )}
                                    </td>
                                    <td>
                                        {canApprove ? (
                                            <div className="flex items-center gap-1.5">
                                                <button
                                                    type="button"
                                                    className="sa-btn-dark px-2.5 py-1.5 text-xs"
                                                    disabled={busyId === f.id}
                                                    onClick={() =>
                                                        handleApproval(
                                                            f.id,
                                                            'Approved',
                                                        )
                                                    }
                                                >
                                                    Approve
                                                </button>
                                                <button
                                                    type="button"
                                                    className="sa-btn-light px-2.5 py-1.5 text-xs"
                                                    disabled={busyId === f.id}
                                                    onClick={() => {
                                                        setRejectTarget(f);
                                                        setRejectRemarks(
                                                            f.remarks || '',
                                                        );
                                                    }}
                                                >
                                                    Not Approve
                                                </button>
                                            </div>
                                        ) : needsResubmit ? (
                                            <button
                                                type="button"
                                                className="sa-btn-dark px-2.5 py-1.5 text-xs"
                                                disabled={busyId === f.id}
                                                onClick={() => {
                                                    setResubmitTarget(f);
                                                    setResubmitFile(null);
                                                }}
                                            >
                                                Resubmit
                                            </button>
                                        ) : (
                                            <span className="text-xs text-[#98a2b3]">
                                                —
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                        {displayedForms.length === 0 && (
                            <tr>
                                <td
                                    colSpan={8}
                                    className="py-6 text-center text-xs text-[#667085]"
                                >
                                    No forms found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export function ChangePasswordPanel({ onClose }: { onClose: () => void }) {
    const [currentPassword, setCurrentPassword] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [saving, setSaving] = useState(false);
    const [msg, setMsg] = useState('');
    const [err, setErr] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setErr('');
        setMsg('');

        if (password !== confirmPassword) {
            setErr('Passwords do not match.');
            return;
        }

        setSaving(true);
        router.patch(
            '/portal/password',
            {
                current_password: currentPassword,
                password,
                password_confirmation: confirmPassword,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setCurrentPassword('');
                    setPassword('');
                    setConfirmPassword('');
                    setMsg('Password updated.');
                },
                onError: (errors) => {
                    setErr(
                        Object.values(errors)[0] ||
                            'Unable to update password.',
                    );
                },
                onFinish: () => setSaving(false),
            },
        );
    };

    return (
        <div className="sa-module-box border-[#0b4399]">
            <div className="sa-module-box-header">
                <h3>Change Password</h3>
                <div className="flex items-center gap-2">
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
                        type="button"
                        className="sa-btn-light px-2.5 py-1 text-xs"
                        onClick={onClose}
                    >
                        Close
                    </button>
                </div>
            </div>

            <form
                onSubmit={handleSubmit}
                className="grid grid-cols-1 items-end gap-3 md:grid-cols-4"
            >
                <div className="sa-field">
                    <label htmlFor="cp-current">Current Password</label>
                    <input
                        id="cp-current"
                        type="password"
                        className="sa-input"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        required
                    />
                </div>
                <div className="sa-field">
                    <label htmlFor="cp-new">New Password</label>
                    <input
                        id="cp-new"
                        type="password"
                        className="sa-input"
                        minLength={4}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                </div>
                <div className="sa-field">
                    <label htmlFor="cp-confirm">Confirm Password</label>
                    <input
                        id="cp-confirm"
                        type="password"
                        className="sa-input"
                        minLength={4}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                    />
                </div>
                <button
                    type="submit"
                    className="sa-btn-dark h-[40px]"
                    disabled={saving}
                >
                    {saving ? (
                        <>
                            <ButtonSpinner />
                            <span>Updating...</span>
                        </>
                    ) : (
                        'Update Password'
                    )}
                </button>
            </form>
        </div>
    );
}

export function StaffTrainingViewer({
    evaluations,
}: {
    evaluations: TrainingEvaluation[];
}) {
    const [roleFilter, setRoleFilter] = useState<'ALL' | 'BASIC' | 'RAT' | 'ATT'>(
        'ALL',
    );

    const filtered = useMemo(() => {
        if (roleFilter === 'ALL') return evaluations;
        return evaluations.filter((ev) => ev.training_role === roleFilter);
    }, [evaluations, roleFilter]);

    return (
        <div className="flex flex-col gap-4">
            <div className="sa-tab-header">
                <h2>BASIC, RAT, and ATT Training Records</h2>
                <div className="sa-toggle-group">
                    {(['ALL', 'BASIC', 'RAT', 'ATT'] as const).map((r) => (
                        <button
                            key={r}
                            type="button"
                            className={`sa-toggle-btn${roleFilter === r ? ' active' : ''}`}
                            onClick={() => setRoleFilter(r)}
                        >
                            {r}
                        </button>
                    ))}
                </div>
            </div>

            <div className="sa-table-wrap">
                <table className="sa-table">
                    <thead>
                        <tr>
                            <th>Personnel</th>
                            <th>Track</th>
                            <th>Tissue Test</th>
                            <th>Criteria</th>
                            <th>Attempts</th>
                            <th>Evaluated</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map((ev) => (
                            <tr key={ev.id}>
                                <td className="font-semibold">
                                    {ev.trainee_name}
                                </td>
                                <td>
                                    <span
                                        className={`sa-tag ${ev.is_active_role ? 'blue' : 'gray'}`}
                                    >
                                        {ev.training_role}
                                    </span>
                                </td>
                                <td>
                                    <span
                                        className={`sa-tag ${
                                            ev.tissue_test === 'Pass'
                                                ? 'green'
                                                : ev.tissue_test === 'Failed'
                                                  ? 'red'
                                                  : 'amber'
                                        }`}
                                    >
                                        {ev.tissue_test}
                                    </span>
                                </td>
                                <td className="text-xs text-[#475467]">
                                    {ev.training_role === 'BASIC' && (
                                        <span>
                                            Fitness:{' '}
                                            <strong>
                                                {ev.physical_fitness}
                                            </strong>{' '}
                                            · Kill Floor:{' '}
                                            <strong>{ev.kill_floor}</strong> ·
                                            Grade: <strong>{ev.grade}</strong>
                                        </span>
                                    )}
                                    {ev.training_role === 'RAT' && (
                                        <span>
                                            Enhancement:{' '}
                                            <strong>{ev.enhancement}</strong> ·
                                            IELTS:{' '}
                                            <strong>
                                                {ev.ielts_grade} (
                                                {ev.ielts_tracker})
                                            </strong>{' '}
                                            · PPT: <strong>{ev.ppt}</strong> ·
                                            Eval:{' '}
                                            <strong>{ev.evaluation}</strong>
                                        </span>
                                    )}
                                    {ev.training_role === 'ATT' && (
                                        <span>
                                            Improvement:{' '}
                                            <strong>{ev.improvement}</strong> ·
                                            IELTS:{' '}
                                            <strong>
                                                {ev.ielts_grade} (
                                                {ev.ielts_tracker})
                                            </strong>{' '}
                                            · Violation:{' '}
                                            <strong>{ev.violation}</strong> ·
                                            Status: <strong>{ev.status}</strong>
                                        </span>
                                    )}
                                </td>
                                <td className="sa-tabular font-bold">
                                    {ordinal(ev.eval_count)}
                                </td>
                                <td className="sa-tabular">
                                    {ev.last_evaluated || '—'}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
