import { router } from '@inertiajs/react';
import {
    Calendar,
    ChevronLeft,
    ChevronRight,
    Eye,
    EyeOff,
} from 'lucide-react';
import { type ReactNode, useMemo, useState } from 'react';
import { ButtonSpinner } from '@/components/ui/button-spinner';
import type {
    ActivityLogItem,
    DocumentItem,
    ManagedUser,
    ModuleDefinition,
} from './types';

function toTitleCase(input: string): string {
    return input.replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function escapeRegex(s: string): string {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function highlightKeywords(text: string, terms: string[]): ReactNode {
    if (!terms.length) return text;
    const regex = new RegExp(`(${terms.map(escapeRegex).join('|')})`, 'gi');
    const parts = text.split(regex);
    return parts.map((part, idx) =>
        terms.some((t) => t.toLowerCase() === part.toLowerCase()) ? (
            <mark key={idx} className="sa-sbert-mark">
                {part}
            </mark>
        ) : (
            part
        ),
    );
}

/* ==========================================================================
   MODULE 6: EMPLOYEES & SCHEDULES
   ========================================================================== */
export function EmployeesModule({ users }: { users: ManagedUser[] }) {
    const [search, setSearch] = useState('');

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        if (!q) return users;
        return users.filter((u) =>
            [
                `EMP-${String(u.id).padStart(4, '0')}`,
                u.name,
                u.role,
                u.station ?? '',
                u.work_schedule ?? '',
                u.duty_status,
            ]
                .join(' ')
                .toLowerCase()
                .includes(q),
        );
    }, [users, search]);

    return (
        <div className="flex flex-col gap-4">
            <div className="sa-tab-header">
                <h2>Employees &amp; Schedules</h2>
                <input
                    type="text"
                    className="sa-input max-w-[290px]"
                    placeholder="Search ID, name, role, or station..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            <div className="sa-table-wrap">
                <table className="sa-table sa-table-fixed min-w-[760px]">
                    <colgroup>
                        <col className="w-[12%]" />
                        <col className="w-[18%]" />
                        <col className="w-[12%]" />
                        <col className="w-[22%]" />
                        <col className="w-[26%]" />
                        <col className="w-[10%]" />
                    </colgroup>
                    <thead>
                        <tr>
                            <th>Employee ID</th>
                            <th>Name</th>
                            <th>Role</th>
                            <th>Station</th>
                            <th>Work Schedule</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map((u) => (
                            <tr key={u.id}>
                                <td className="sa-tabular font-bold">
                                    EMP-{String(u.id).padStart(4, '0')}
                                </td>
                                <td className="font-semibold">{u.name}</td>
                                <td>{u.role}</td>
                                <td>
                                    {u.station ||
                                        'Slaughter Floor & Sanitation'}
                                </td>
                                <td className="sa-tabular">
                                    {u.work_schedule ||
                                        'Shift A · 03:00 AM – 11:00 AM'}
                                </td>
                                <td>
                                    <span
                                        className={`sa-tag ${
                                            u.duty_status === 'On Duty'
                                                ? 'green'
                                                : 'blue'
                                        }`}
                                    >
                                        {u.duty_status}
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

/* ==========================================================================
   MODULE 7: UPLOAD DOCUMENTS & S-BERT SEARCH
   ========================================================================== */
export function SbertDocumentsModule({
    documents,
    uploadUrl = '/super-admin/documents',
}: {
    documents: DocumentItem[];
    uploadUrl?: string;
}) {
    // Draft inputs (typing does NOT filter)
    const [draftQuery, setDraftQuery] = useState('');
    const [draftModule, setDraftModule] = useState('All');
    const [draftStatus, setDraftStatus] = useState('All');

    // Applied search state (updated ONLY on Search Submit / Enter)
    const [appliedQuery, setAppliedQuery] = useState('');
    const [appliedModule, setAppliedModule] = useState('All');
    const [appliedStatus, setAppliedStatus] = useState('All');

    // Upload form state
    const [code, setCode] = useState('');
    const [title, setTitle] = useState('');
    const [moduleName, setModuleName] = useState('Meat Inspection Records');
    const [entity, setEntity] = useState('');
    const [status, setStatus] = useState('Submitted');
    const [content, setContent] = useState('');
    const [file, setFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [uploadMsg, setUploadMsg] = useState('');
    const [uploadErr, setUploadErr] = useState('');

    const appliedTerms = useMemo(
        () =>
            appliedQuery
                .trim()
                .split(/\s+/)
                .filter((t) => t.length >= 2),
        [appliedQuery],
    );

    const hasActiveSearch =
        appliedTerms.length > 0 ||
        appliedModule !== 'All' ||
        appliedStatus !== 'All';

    const displayedDocs = useMemo(() => {
        return documents.filter((doc) => {
            const matchModule =
                appliedModule === 'All' || doc.module === appliedModule;
            const matchStatus =
                appliedStatus === 'All' || doc.status === appliedStatus;
            if (!matchModule || !matchStatus) return false;
            if (appliedTerms.length === 0) return true;

            const haystack = [
                doc.code,
                doc.module,
                doc.title,
                doc.entity,
                doc.content,
                doc.status,
            ]
                .join(' ')
                .toLowerCase();

            return appliedTerms.some((term) =>
                haystack.includes(term.toLowerCase()),
            );
        });
    }, [documents, appliedTerms, appliedModule, appliedStatus]);

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setAppliedQuery(draftQuery);
        setAppliedModule(draftModule);
        setAppliedStatus(draftStatus);
    };

    const handleResetSearch = () => {
        setDraftQuery('');
        setDraftModule('All');
        setDraftStatus('All');
        setAppliedQuery('');
        setAppliedModule('All');
        setAppliedStatus('All');
    };

    const handleUploadSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setUploading(true);
        setUploadMsg('');
        setUploadErr('');

        router.post(
            uploadUrl,
            {
                code: code.trim().toUpperCase(),
                title: toTitleCase(title.trim()),
                module: moduleName,
                entity: entity.trim(),
                status,
                content: content.trim(),
                file,
            },
            {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => {
                    setCode('');
                    setTitle('');
                    setEntity('');
                    setContent('');
                    setFile(null);
                    setUploadMsg('Document uploaded and indexed.');
                },
                onError: (errors) => {
                    const first = Object.values(errors)[0];
                    setUploadErr(first || 'Unable to upload document.');
                },
                onFinish: () => setUploading(false),
            },
        );
    };

    return (
        <div className="flex flex-col gap-5">
            <div className="sa-tab-header">
                <h2>Upload Documents &amp; S-BERT Search</h2>
            </div>

            {/* S-BERT SEARCH BAR */}
            <div className="sa-module-box">
                <form
                    onSubmit={handleSearchSubmit}
                    className="grid grid-cols-1 items-end gap-3 md:grid-cols-12"
                >
                    <div className="sa-field md:col-span-5">
                        <label htmlFor="sbert-q">
                            Semantic / Keyword Query
                        </label>
                        <input
                            id="sbert-q"
                            type="text"
                            className="sa-input"
                            placeholder="e.g. hygiene sanitation, STDR LGU share, RAT assessment..."
                            value={draftQuery}
                            onChange={(e) => setDraftQuery(e.target.value)}
                        />
                    </div>
                    <div className="sa-field md:col-span-3">
                        <label htmlFor="sbert-mod">Module</label>
                        <select
                            id="sbert-mod"
                            className="sa-select"
                            value={draftModule}
                            onChange={(e) => setDraftModule(e.target.value)}
                        >
                            <option value="All">All Modules</option>
                            <option value="Meat Inspection Records">
                                Meat Inspection Records
                            </option>
                            <option value="Slaughterhouse Records">
                                Slaughterhouse Records
                            </option>
                            <option value="Required Employee Forms">
                                Required Employee Forms
                            </option>
                            <option value="BASIC, RAT, ATT Training">
                                BASIC, RAT, ATT Training
                            </option>
                        </select>
                    </div>
                    <div className="sa-field md:col-span-2">
                        <label htmlFor="sbert-status">Status</label>
                        <select
                            id="sbert-status"
                            className="sa-select"
                            value={draftStatus}
                            onChange={(e) => setDraftStatus(e.target.value)}
                        >
                            <option value="All">All</option>
                            <option value="Submitted">Submitted</option>
                            <option value="Pending">Pending</option>
                            <option value="Overdue">Overdue</option>
                            <option value="Missing">Missing</option>
                        </select>
                    </div>
                    <div className="flex gap-2 md:col-span-2">
                        <button
                            type="submit"
                            className="sa-btn-dark h-[40px] flex-1"
                        >
                            Search
                        </button>
                        {hasActiveSearch && (
                            <button
                                type="button"
                                className="sa-btn-light h-[40px]"
                                onClick={handleResetSearch}
                            >
                                Reset
                            </button>
                        )}
                    </div>
                </form>

                <div className="sa-table-wrap">
                    <table className="sa-table">
                        <thead>
                            <tr>
                                <th>Ref Code</th>
                                <th>Document Title &amp; Summary</th>
                                <th>Module</th>
                                <th>Species / Employee</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {displayedDocs.map((doc) => (
                                <tr
                                    key={doc.id}
                                    className={
                                        appliedTerms.length > 0
                                            ? 'sa-sbert-matched'
                                            : ''
                                    }
                                >
                                    <td className="sa-tabular font-bold whitespace-nowrap">
                                        {highlightKeywords(
                                            doc.code,
                                            appliedTerms,
                                        )}
                                    </td>
                                    <td>
                                        <div className="font-semibold text-[#111318]">
                                            {highlightKeywords(
                                                doc.title,
                                                appliedTerms,
                                            )}
                                        </div>
                                        <div className="mt-0.5 text-xs text-[#667085]">
                                            {highlightKeywords(
                                                doc.content,
                                                appliedTerms,
                                            )}
                                        </div>
                                    </td>
                                    <td>
                                        {highlightKeywords(
                                            doc.module,
                                            appliedTerms,
                                        )}
                                    </td>
                                    <td>
                                        {highlightKeywords(
                                            doc.entity,
                                            appliedTerms,
                                        )}
                                    </td>
                                    <td>
                                        <span
                                            className={`sa-tag ${
                                                doc.status === 'Submitted'
                                                    ? 'green'
                                                    : doc.status === 'Overdue'
                                                      ? 'orange'
                                                      : doc.status === 'Missing'
                                                        ? 'red'
                                                        : 'blue'
                                            }`}
                                        >
                                            {doc.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                            {displayedDocs.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="py-8 text-center text-[#667085]"
                                    >
                                        No documents matched your search query.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* UPLOAD DOCUMENT FORM */}
            <div className="sa-module-box">
                <div className="sa-module-box-header">
                    <h3>Upload New Document</h3>
                    {uploadMsg && (
                        <span className="text-xs font-semibold text-[#027a48]">
                            {uploadMsg}
                        </span>
                    )}
                    {uploadErr && (
                        <span className="text-xs font-semibold text-[#b42318]">
                            {uploadErr}
                        </span>
                    )}
                </div>

                <form
                    onSubmit={handleUploadSubmit}
                    className="grid grid-cols-1 gap-3.5 md:grid-cols-3"
                >
                    <div className="sa-field">
                        <label htmlFor="doc-code">Reference Code</label>
                        <input
                            id="doc-code"
                            type="text"
                            className="sa-input"
                            placeholder="e.g. DOC-2026-015"
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            required
                        />
                    </div>
                    <div className="sa-field">
                        <label htmlFor="doc-title">Document Title</label>
                        <input
                            id="doc-title"
                            type="text"
                            className="sa-input"
                            placeholder="e.g. Slaughter Floor Hygiene Report"
                            value={title}
                            onChange={(e) =>
                                setTitle(toTitleCase(e.target.value))
                            }
                            required
                        />
                    </div>
                    <div className="sa-field">
                        <label htmlFor="doc-module">Module</label>
                        <select
                            id="doc-module"
                            className="sa-select"
                            value={moduleName}
                            onChange={(e) => setModuleName(e.target.value)}
                        >
                            <option value="Meat Inspection Records">
                                Meat Inspection Records
                            </option>
                            <option value="Slaughterhouse Records">
                                Slaughterhouse Records
                            </option>
                            <option value="Required Employee Forms">
                                Required Employee Forms
                            </option>
                            <option value="BASIC, RAT, ATT Training">
                                BASIC, RAT, ATT Training
                            </option>
                        </select>
                    </div>
                    <div className="sa-field">
                        <label htmlFor="doc-entity">Species / Employee</label>
                        <input
                            id="doc-entity"
                            type="text"
                            className="sa-input"
                            placeholder="e.g. Hog · M. Santos"
                            value={entity}
                            onChange={(e) => setEntity(e.target.value)}
                            required
                        />
                    </div>
                    <div className="sa-field">
                        <label htmlFor="doc-status">Status</label>
                        <select
                            id="doc-status"
                            className="sa-select"
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                        >
                            <option value="Submitted">Submitted</option>
                            <option value="Pending">Pending</option>
                            <option value="Overdue">Overdue</option>
                            <option value="Missing">Missing</option>
                        </select>
                    </div>
                    <div className="sa-field">
                        <label htmlFor="doc-file">File Upload (Optional)</label>
                        <input
                            id="doc-file"
                            type="file"
                            className="sa-input"
                            onChange={(e) =>
                                setFile(e.target.files?.[0] ?? null)
                            }
                        />
                    </div>
                    <div className="sa-field md:col-span-3">
                        <label htmlFor="doc-summary">
                            Summary / Searchable Notes
                        </label>
                        <input
                            id="doc-summary"
                            type="text"
                            className="sa-input"
                            placeholder="Brief description of inspection, sanitation, or training contents..."
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                        />
                    </div>
                    <div className="flex justify-end md:col-span-3">
                        <button
                            type="submit"
                            className="sa-btn-dark px-5"
                            disabled={uploading}
                        >
                            {uploading ? (
                                <>
                                    <ButtonSpinner />
                                    <span>Uploading...</span>
                                </>
                            ) : (
                                'Upload Document'
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

/* ==========================================================================
   MODULE 8: MANAGE USERS & ROLES (WITH SPATIE MODULE ACCESS CONTROL)
   ========================================================================== */
export function ManageUsersModule({
    users,
    availableModules,
    roleDefaults,
}: {
    users: ManagedUser[];
    availableModules: Record<string, ModuleDefinition>;
    roleDefaults: Record<string, string[]>;
}) {
    const moduleEntries = useMemo(
        () => Object.entries(availableModules),
        [availableModules],
    );

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState<
        'Super Admin' | 'Admin' | 'Employee' | 'Trainee'
    >('Admin');
    const [department, setDepartment] = useState('Meat Inspection & Records');
    const [createPermissions, setCreatePermissions] = useState<string[]>(
        () => roleDefaults['Admin'] ?? [],
    );
    const [creating, setCreating] = useState(false);
    const [feedback, setFeedback] = useState('');
    const [errorMsg, setErrorMsg] = useState('');

    // Spatie module access editor for an existing user
    const [accessTarget, setAccessTarget] = useState<ManagedUser | null>(null);
    const [draftPermissions, setDraftPermissions] = useState<string[]>([]);
    const [savingAccess, setSavingAccess] = useState(false);
    const [accessSuccess, setAccessSuccess] = useState('');
    const [accessError, setAccessError] = useState('');

    // Password recovery state
    const [resetTarget, setResetTarget] = useState<ManagedUser | null>(null);
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showResetPw, setShowResetPw] = useState(false);
    const [resetting, setResetting] = useState(false);
    const [resetSuccess, setResetSuccess] = useState('');
    const [resetError, setResetError] = useState('');

    const handleSelectCreateRole = (
        nextRole: 'Super Admin' | 'Admin' | 'Employee' | 'Trainee',
    ) => {
        setRole(nextRole);
        setCreatePermissions(roleDefaults[nextRole] ?? []);
    };

    const toggleCreatePermission = (permKey: string) => {
        if (role === 'Super Admin') return;
        setCreatePermissions((prev) =>
            prev.includes(permKey)
                ? prev.filter((p) => p !== permKey)
                : [...prev, permKey],
        );
    };

    const openAccessPanel = (target: ManagedUser) => {
        setResetTarget(null);
        setAccessError('');
        setAccessSuccess('');
        setAccessTarget(target);
        setDraftPermissions(target.permissions ?? []);
    };

    const toggleDraftPermission = (permKey: string) => {
        setDraftPermissions((prev) =>
            prev.includes(permKey)
                ? prev.filter((p) => p !== permKey)
                : [...prev, permKey],
        );
    };

    const handleSaveUserAccess = () => {
        if (!accessTarget) return;
        setSavingAccess(true);
        setAccessError('');
        setAccessSuccess('');

        router.patch(
            `/super-admin/users/${accessTarget.id}/permissions`,
            { permissions: draftPermissions },
            {
                preserveScroll: true,
                onSuccess: () => {
                    const targetName = accessTarget.name;
                    const count = draftPermissions.length;
                    setAccessTarget(null);
                    setAccessSuccess(
                        `Updated access for ${targetName} (${count}/${moduleEntries.length}).`,
                    );
                },
                onError: (errors) => {
                    const first = Object.values(errors)[0];
                    setAccessError(first || 'Unable to update module access.');
                },
                onFinish: () => setSavingAccess(false),
            },
        );
    };

    const handleResetPasswordSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!resetTarget) return;
        setResetError('');
        setResetSuccess('');

        if (newPassword !== confirmPassword) {
            setResetError('New password and confirmation do not match.');
            return;
        }

        setResetting(true);
        router.patch(
            `/super-admin/users/${resetTarget.id}/password`,
            {
                password: newPassword,
                password_confirmation: confirmPassword,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    const targetName = resetTarget.name;
                    setNewPassword('');
                    setConfirmPassword('');
                    setResetTarget(null);
                    setShowResetPw(false);
                    setResetSuccess(
                        `Password updated for ${targetName}. They can now sign in with the new password.`,
                    );
                },
                onError: (errors) => {
                    const first = Object.values(errors)[0];
                    setResetError(first || 'Unable to reset password.');
                },
                onFinish: () => setResetting(false),
            },
        );
    };

    const handleCreateUser = (e: React.FormEvent) => {
        e.preventDefault();
        setCreating(true);
        setFeedback('');
        setErrorMsg('');

        router.post(
            '/super-admin/users',
            {
                name: toTitleCase(name.trim()),
                email: email.trim().toLowerCase(),
                password,
                role,
                department: department.trim(),
                permissions: createPermissions,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setName('');
                    setEmail('');
                    setPassword('');
                    setFeedback(
                        'Account created with Spatie role and module permissions.',
                    );
                },
                onError: (errors) => {
                    const first = Object.values(errors)[0];
                    setErrorMsg(first || 'Unable to create account.');
                },
                onFinish: () => setCreating(false),
            },
        );
    };

    const handleRoleChange = (userId: number, nextRole: string) => {
        router.patch(
            `/super-admin/users/${userId}/role`,
            { role: nextRole },
            { preserveScroll: true },
        );
    };

    const handleApproval = (
        userId: number,
        approval_status: 'Approved' | 'Not Approved',
    ) => {
        router.patch(
            `/super-admin/users/${userId}/approval`,
            { approval_status },
            { preserveScroll: true },
        );
    };

    return (
        <div className="flex flex-col gap-5">
            <div className="sa-tab-header">
                <h2>Manage Users &amp; Roles</h2>
            </div>

            {/* CREATE ACCOUNT */}
            <div className="sa-module-box">
                <div className="sa-module-box-header">
                    <h3>Create Account</h3>
                    {feedback && (
                        <span className="text-xs font-semibold text-[#027a48]">
                            {feedback}
                        </span>
                    )}
                    {errorMsg && (
                        <span className="text-xs font-semibold text-[#b42318]">
                            {errorMsg}
                        </span>
                    )}
                </div>

                <form onSubmit={handleCreateUser} className="flex flex-col gap-3.5">
                    <div className="grid grid-cols-1 items-end gap-3.5 md:grid-cols-3">
                        <div className="sa-field">
                            <label htmlFor="u-name">Full Name</label>
                            <input
                                id="u-name"
                                type="text"
                                className="sa-input"
                                placeholder="Juan Dela Cruz"
                                value={name}
                                onChange={(e) =>
                                    setName(toTitleCase(e.target.value))
                                }
                                required
                            />
                        </div>
                        <div className="sa-field">
                            <label htmlFor="u-email">Email</label>
                            <input
                                id="u-email"
                                type="email"
                                className="sa-input"
                                placeholder="user@digoscity.gov.ph"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                        <div className="sa-field">
                            <label htmlFor="u-pass">Password</label>
                            <input
                                id="u-pass"
                                type="password"
                                className="sa-input"
                                placeholder="Min 4 characters"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                minLength={4}
                            />
                        </div>
                        <div className="sa-field">
                            <label htmlFor="u-role">Role</label>
                            <select
                                id="u-role"
                                className="sa-select"
                                value={role}
                                onChange={(e) =>
                                    handleSelectCreateRole(
                                        e.target.value as
                                            | 'Super Admin'
                                            | 'Admin'
                                            | 'Employee'
                                            | 'Trainee',
                                    )
                                }
                            >
                                <option value="Super Admin">Super Admin</option>
                                <option value="Admin">Admin</option>
                                <option value="Employee">Employee</option>
                                <option value="Trainee">Trainee</option>
                            </select>
                        </div>
                        <div className="sa-field">
                            <label htmlFor="u-dept">Department</label>
                            <input
                                id="u-dept"
                                type="text"
                                className="sa-input"
                                value={department}
                                onChange={(e) => setDepartment(e.target.value)}
                                required
                            />
                        </div>
                        <button
                            type="submit"
                            className="sa-btn-dark h-[40px]"
                            disabled={creating}
                        >
                            {creating ? (
                                <>
                                    <ButtonSpinner />
                                    <span>Creating...</span>
                                </>
                            ) : (
                                'Create Account'
                            )}
                        </button>
                    </div>

                    <div
                        className={`rounded-xl border bg-white p-3 transition ${
                            accessTarget
                                ? 'border-[#0b4399]'
                                : 'border-[#e4e7ec]'
                        }`}
                    >
                        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                            <span className="sa-tabular text-xs font-bold tracking-wide text-[#111318] uppercase">
                                {accessTarget
                                    ? `Module Access — ${accessTarget.name} (${accessTarget.role}) · ${draftPermissions.length}/${moduleEntries.length}`
                                    : `Modules (${role === 'Super Admin' ? moduleEntries.length : createPermissions.length}/${moduleEntries.length})`}
                            </span>
                            {accessTarget ? (
                                <div className="flex flex-wrap items-center gap-1.5">
                                    <button
                                        type="button"
                                        className="sa-btn-light px-2.5 py-1 text-[11px]"
                                        onClick={() =>
                                            setDraftPermissions(
                                                moduleEntries.map(([k]) => k),
                                            )
                                        }
                                    >
                                        All
                                    </button>
                                    <button
                                        type="button"
                                        className="sa-btn-light px-2.5 py-1 text-[11px]"
                                        onClick={() =>
                                            setDraftPermissions(
                                                roleDefaults[
                                                    accessTarget.role
                                                ] ?? [],
                                            )
                                        }
                                    >
                                        Defaults
                                    </button>
                                    <button
                                        type="button"
                                        className="sa-btn-light px-2.5 py-1 text-[11px]"
                                        onClick={() => setDraftPermissions([])}
                                    >
                                        Clear
                                    </button>
                                    <button
                                        type="button"
                                        className="sa-btn-light px-2.5 py-1 text-[11px]"
                                        onClick={() => setAccessTarget(null)}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="button"
                                        className="sa-btn-dark h-[28px] px-3 text-[11px]"
                                        disabled={savingAccess}
                                        onClick={handleSaveUserAccess}
                                    >
                                        {savingAccess ? (
                                            <>
                                                <ButtonSpinner />
                                                <span>Saving...</span>
                                            </>
                                        ) : (
                                            'Save Access'
                                        )}
                                    </button>
                                </div>
                            ) : (
                                role !== 'Super Admin' && (
                                    <div className="flex items-center gap-1.5">
                                        <button
                                            type="button"
                                            className="sa-btn-light px-2.5 py-1 text-[11px]"
                                            onClick={() =>
                                                setCreatePermissions(
                                                    moduleEntries.map(
                                                        ([k]) => k,
                                                    ),
                                                )
                                            }
                                        >
                                            All
                                        </button>
                                        <button
                                            type="button"
                                            className="sa-btn-light px-2.5 py-1 text-[11px]"
                                            onClick={() =>
                                                setCreatePermissions(
                                                    roleDefaults[role] ?? [],
                                                )
                                            }
                                        >
                                            Defaults
                                        </button>
                                        <button
                                            type="button"
                                            className="sa-btn-light px-2.5 py-1 text-[11px]"
                                            onClick={() =>
                                                setCreatePermissions([])
                                            }
                                        >
                                            Clear
                                        </button>
                                    </div>
                                )
                            )}
                        </div>

                        {accessTarget && accessError && (
                            <div className="mb-2 text-xs font-semibold text-[#b42318]">
                                {accessError}
                            </div>
                        )}

                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                            {moduleEntries.map(([permKey, mod]) => {
                                const checked = accessTarget
                                    ? draftPermissions.includes(permKey)
                                    : role === 'Super Admin' ||
                                      createPermissions.includes(permKey);
                                const isDisabled =
                                    !accessTarget && role === 'Super Admin';
                                return (
                                    <label
                                        key={permKey}
                                        className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                                            checked
                                                ? 'border-[#0b4399] bg-[#eff6ff] text-[#111318]'
                                                : 'border-[#e4e7ec] bg-[#f8f9fb] text-[#475467]'
                                        }`}
                                    >
                                        <input
                                            type="checkbox"
                                            className="h-3.5 w-3.5 shrink-0 accent-[#111318]"
                                            checked={checked}
                                            disabled={isDisabled}
                                            onChange={() =>
                                                accessTarget
                                                    ? toggleDraftPermission(
                                                          permKey,
                                                      )
                                                    : toggleCreatePermission(
                                                          permKey,
                                                      )
                                            }
                                        />
                                        <span className="truncate">
                                            {mod.label}
                                        </span>
                                    </label>
                                );
                            })}
                        </div>
                    </div>
                </form>
            </div>

            {accessSuccess && !accessTarget && (
                <div className="rounded-xl border border-[#abefc6] bg-[#ecfdf3] px-4 py-2.5 text-xs font-semibold text-[#027a48]">
                    {accessSuccess}
                </div>
            )}

            {resetSuccess && !resetTarget && (
                <div className="rounded-xl border border-[#abefc6] bg-[#ecfdf3] px-4 py-2.5 text-xs font-semibold text-[#027a48]">
                    {resetSuccess}
                </div>
            )}

            {/* PASSWORD RESET */}
            {resetTarget && (
                <div className="sa-module-box border-[#0b4399]">
                    <div className="sa-module-box-header">
                        <h3>
                            Reset Password — {resetTarget.name} (
                            {resetTarget.email})
                        </h3>
                        <button
                            type="button"
                            className="sa-btn-light text-xs"
                            onClick={() => {
                                setResetTarget(null);
                                setNewPassword('');
                                setConfirmPassword('');
                                setResetError('');
                            }}
                        >
                            Cancel
                        </button>
                    </div>

                    {resetError && (
                        <div className="text-xs font-semibold text-[#b42318]">
                            {resetError}
                        </div>
                    )}

                    <form
                        onSubmit={handleResetPasswordSubmit}
                        className="grid grid-cols-1 items-end gap-3.5 md:grid-cols-3"
                    >
                        <div className="sa-field">
                            <label htmlFor="reset-new-pw">New Password</label>
                            <div className="relative flex items-center">
                                <input
                                    id="reset-new-pw"
                                    type={showResetPw ? 'text' : 'password'}
                                    className="sa-input pr-9"
                                    placeholder="Min 4 characters"
                                    value={newPassword}
                                    onChange={(e) =>
                                        setNewPassword(e.target.value)
                                    }
                                    required
                                    minLength={4}
                                    autoFocus
                                />
                                <button
                                    type="button"
                                    className="absolute right-2.5 text-[#667085] hover:text-[#111318]"
                                    onClick={() =>
                                        setShowResetPw((prev) => !prev)
                                    }
                                    aria-label="Toggle password visibility"
                                >
                                    {showResetPw ? (
                                        <EyeOff className="h-4 w-4" />
                                    ) : (
                                        <Eye className="h-4 w-4" />
                                    )}
                                </button>
                            </div>
                        </div>

                        <div className="sa-field">
                            <label htmlFor="reset-confirm-pw">
                                Confirm Password
                            </label>
                            <input
                                id="reset-confirm-pw"
                                type={showResetPw ? 'text' : 'password'}
                                className="sa-input"
                                placeholder="Confirm password"
                                value={confirmPassword}
                                onChange={(e) =>
                                    setConfirmPassword(e.target.value)
                                }
                                required
                                minLength={4}
                            />
                        </div>

                        <button
                            type="submit"
                            className="sa-btn-dark h-[40px]"
                            disabled={resetting}
                        >
                            {resetting ? (
                                <>
                                    <ButtonSpinner />
                                    <span>Saving...</span>
                                </>
                            ) : (
                                'Save Password'
                            )}
                        </button>
                    </form>
                </div>
            )}

            {/* USERS TABLE */}
            <div className="sa-table-wrap">
                <table className="sa-table">
                    <thead>
                        <tr>
                            <th>Full Name</th>
                            <th>Email</th>
                            <th>Department</th>
                            <th>Role</th>
                            <th>Modules</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map((u) => {
                            const perms = u.permissions ?? [];
                            const isSuper = u.role === 'Super Admin';
                            const moduleTitleList = perms
                                .map(
                                    (pKey) =>
                                        availableModules[pKey]?.label ?? pKey,
                                )
                                .join(', ');
                            return (
                                <tr key={u.id}>
                                    <td className="font-semibold text-[#111318]">
                                        {u.name}
                                    </td>
                                    <td>{u.email}</td>
                                    <td>{u.department}</td>
                                    <td>
                                        <select
                                            className="sa-select max-w-[135px] py-1.5 text-xs font-semibold"
                                            value={u.role}
                                            onChange={(e) =>
                                                handleRoleChange(
                                                    u.id,
                                                    e.target.value,
                                                )
                                            }
                                            aria-label={`Role for ${u.name}`}
                                        >
                                            <option value="Super Admin">
                                                Super Admin
                                            </option>
                                            <option value="Admin">Admin</option>
                                            <option value="Employee">
                                                Employee
                                            </option>
                                            <option value="Trainee">
                                                Trainee
                                            </option>
                                        </select>
                                    </td>
                                    <td
                                        className="sa-tabular"
                                        title={
                                            isSuper
                                                ? 'All modules'
                                                : moduleTitleList || 'None'
                                        }
                                    >
                                        <span
                                            className={`sa-tag ${
                                                isSuper || perms.length > 0
                                                    ? 'blue'
                                                    : 'gray'
                                            }`}
                                        >
                                            {isSuper
                                                ? `All (${moduleEntries.length})`
                                                : `${perms.length}/${moduleEntries.length}`}
                                        </span>
                                    </td>
                                    <td>
                                        <span
                                            className={`sa-tag ${
                                                u.approval_status === 'Approved'
                                                    ? 'green'
                                                    : 'red'
                                            }`}
                                        >
                                            {u.approval_status}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="flex flex-wrap items-center gap-1.5">
                                            {!isSuper && (
                                                <button
                                                    type="button"
                                                    className="sa-btn-light px-2.5 py-1.5 text-xs"
                                                    onClick={() =>
                                                        openAccessPanel(u)
                                                    }
                                                >
                                                    Modules
                                                </button>
                                            )}
                                            {u.approval_status !==
                                                'Approved' && (
                                                <button
                                                    type="button"
                                                    className="sa-btn-dark px-2.5 py-1.5 text-xs"
                                                    onClick={() =>
                                                        handleApproval(
                                                            u.id,
                                                            'Approved',
                                                        )
                                                    }
                                                >
                                                    Approve
                                                </button>
                                            )}
                                            {u.approval_status !==
                                                'Not Approved' && (
                                                <button
                                                    type="button"
                                                    className="sa-btn-light px-2.5 py-1.5 text-xs"
                                                    onClick={() =>
                                                        handleApproval(
                                                            u.id,
                                                            'Not Approved',
                                                        )
                                                    }
                                                >
                                                    Not Approve
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                className="sa-btn-light px-2.5 py-1.5 text-xs"
                                                onClick={() => {
                                                    setAccessTarget(null);
                                                    setResetTarget(u);
                                                    setNewPassword('');
                                                    setConfirmPassword('');
                                                    setResetError('');
                                                    setResetSuccess('');
                                                }}
                                            >
                                                Reset Password
                                            </button>
                                        </div>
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

/* ==========================================================================
   MODULE 9: SYSTEM ACTIVITY (TIME IN / TIME OUT + SINGLE-DAY CALENDAR)
   ========================================================================== */
const MONTHS_SHORT_ACT = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
];
const MONTHS_FULL_ACT = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
];

export function SystemActivityModule({ logs }: { logs: ActivityLogItem[] }) {
    const [selectedDateStr, setSelectedDateStr] = useState<string>(''); // '' = All dates
    const [statusFilter, setStatusFilter] = useState<
        'All' | 'On Duty' | 'Timed Out'
    >('All');
    const [calOpen, setCalOpen] = useState(false);
    const [calYear, setCalYear] = useState(2026);
    const [calMonth, setCalMonth] = useState(10); // 10 = November

    const dateFilteredLogs = useMemo(() => {
        if (!selectedDateStr) return logs;
        return logs.filter(
            (l) => l.log_date.toLowerCase() === selectedDateStr.toLowerCase(),
        );
    }, [logs, selectedDateStr]);

    const onDutyCount = useMemo(
        () => dateFilteredLogs.filter((l) => l.status === 'On Duty').length,
        [dateFilteredLogs],
    );

    const timedOutCount = useMemo(
        () => dateFilteredLogs.filter((l) => l.status === 'Timed Out').length,
        [dateFilteredLogs],
    );

    const filteredLogs = useMemo(() => {
        if (statusFilter === 'All') return dateFilteredLogs;
        return dateFilteredLogs.filter((l) => l.status === statusFilter);
    }, [dateFilteredLogs, statusFilter]);

    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const firstWeekday = new Date(calYear, calMonth, 1).getDay();

    const handlePickDay = (day: number) => {
        const formatted = `${String(day).padStart(2, '0')} ${MONTHS_SHORT_ACT[calMonth]} ${calYear}`;
        setSelectedDateStr(formatted);
        setCalOpen(false);
    };

    return (
        <div className="flex flex-col gap-4">
            <div className="sa-tab-header">
                <h2>System Activity</h2>

                <div className="sa-controls-row relative">
                    <div className="sa-toggle-group">
                        {(
                            [
                                { id: 'All', count: dateFilteredLogs.length },
                                { id: 'On Duty', count: onDutyCount },
                                { id: 'Timed Out', count: timedOutCount },
                            ] as const
                        ).map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                className={`sa-toggle-btn sa-tabular${statusFilter === item.id ? ' active' : ''}`}
                                onClick={() => setStatusFilter(item.id)}
                            >
                                {item.id} ({item.count})
                            </button>
                        ))}
                    </div>

                    <button
                        type="button"
                        className="sa-btn-light"
                        onClick={() => setCalOpen((o) => !o)}
                    >
                        <Calendar className="h-3.5 w-3.5 text-[#0b4399]" />
                        <span>{selectedDateStr || 'All Dates'}</span>
                    </button>

                    {selectedDateStr && (
                        <button
                            type="button"
                            className="sa-btn-dark text-xs"
                            onClick={() => setSelectedDateStr('')}
                        >
                            Show All Dates
                        </button>
                    )}

                    {calOpen && (
                        <div className="sa-cal-popover">
                            <div className="flex items-center justify-between border-b border-[#e4e7ec] pb-2">
                                <button
                                    type="button"
                                    className="sa-btn-light px-2 py-1"
                                    onClick={() => {
                                        if (calMonth === 0) {
                                            setCalMonth(11);
                                            setCalYear((y) => y - 1);
                                        } else {
                                            setCalMonth((m) => m - 1);
                                        }
                                    }}
                                >
                                    <ChevronLeft className="h-3.5 w-3.5" />
                                </button>
                                <span className="text-sm font-bold text-[#111318]">
                                    {MONTHS_FULL_ACT[calMonth]} {calYear}
                                </span>
                                <button
                                    type="button"
                                    className="sa-btn-light px-2 py-1"
                                    onClick={() => {
                                        if (calMonth === 11) {
                                            setCalMonth(0);
                                            setCalYear((y) => y + 1);
                                        } else {
                                            setCalMonth((m) => m + 1);
                                        }
                                    }}
                                >
                                    <ChevronRight className="h-3.5 w-3.5" />
                                </button>
                            </div>

                            <div className="grid grid-cols-7 text-center text-[10px] font-bold text-[#667085] uppercase">
                                {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(
                                    (d) => (
                                        <span key={d}>{d}</span>
                                    ),
                                )}
                            </div>

                            <div className="grid grid-cols-7 gap-0.5">
                                {Array.from({ length: firstWeekday }).map(
                                    (_, i) => (
                                        <span key={`e-${i}`} />
                                    ),
                                )}
                                {Array.from(
                                    { length: daysInMonth },
                                    (_, i) => i + 1,
                                ).map((day) => {
                                    const label = `${String(day).padStart(2, '0')} ${MONTHS_SHORT_ACT[calMonth]} ${calYear}`;
                                    const isSel = selectedDateStr === label;
                                    return (
                                        <button
                                            key={day}
                                            type="button"
                                            className={`sa-cal-day${isSel ? ' selected' : ''}`}
                                            onClick={() => handlePickDay(day)}
                                        >
                                            {day}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div className="sa-table-wrap">
                <table className="sa-table sa-table-fixed min-w-[900px]">
                    <colgroup>
                        <col className="w-[18%]" />
                        <col className="w-[9%]" />
                        <col className="w-[15%]" />
                        <col className="w-[26%]" />
                        <col className="w-[9%]" />
                        <col className="w-[8%]" />
                        <col className="w-[8%]" />
                        <col className="w-[7%]" />
                    </colgroup>
                    <thead>
                        <tr>
                            <th>User</th>
                            <th>Role</th>
                            <th>Module</th>
                            <th>Activity</th>
                            <th>Date</th>
                            <th>Time In</th>
                            <th>Time Out</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredLogs.map((log) => (
                            <tr key={log.id}>
                                <td>
                                    <div className="font-semibold text-[#111318]">
                                        {log.user_name}
                                    </div>
                                    <div className="text-[11px] text-[#667085]">
                                        {log.user_email}
                                    </div>
                                </td>
                                <td>{log.role}</td>
                                <td>{log.module}</td>
                                <td>{log.activity}</td>
                                <td className="sa-tabular whitespace-nowrap">
                                    {log.log_date}
                                </td>
                                <td className="sa-tabular whitespace-nowrap">
                                    {log.time_in}
                                </td>
                                <td className="sa-tabular whitespace-nowrap">
                                    {log.time_out}
                                </td>
                                <td>
                                    <span
                                        className={`sa-tag ${
                                            log.status === 'On Duty'
                                                ? 'green'
                                                : 'gray'
                                        }`}
                                    >
                                        {log.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                        {filteredLogs.length === 0 && (
                            <tr>
                                <td
                                    colSpan={8}
                                    className="py-8 text-center text-[#667085]"
                                >
                                    No duty or activity logs recorded for{' '}
                                    {selectedDateStr}.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
