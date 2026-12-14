import { Head, router } from '@inertiajs/react';
import { type ReactNode, useCallback, useMemo, useState } from 'react';
import { ButtonSpinner } from '@/components/ui/button-spinner';
import { TabLoadingPanel } from '@/components/ui/tab-loading-panel';
import { useLazyTab, useMobileDrawerLock } from '@/hooks/use-lazy-tab';
import {
    ChangePasswordPanel,
    StaffFormsModule,
    StaffInspectionsModule,
    StaffSlaughterModule,
    StaffTrainingViewer,
} from '@/components/portal/staff-modules';
import { TraineeSheetReadOnly } from '@/components/portal/trainee-sheet-module';
import {
    EmployeesModule,
    SbertDocumentsModule,
    SystemActivityModule,
} from '@/components/super-admin/admin-nlp-activity';
import StdrModule from '@/components/super-admin/stdr-module';
import type {
    NavTabId,
    TraineePortalPageProps,
} from '@/components/super-admin/types';

type TraineeTabId =
    | 'trainee-dashboard'
    | 'stdr'
    | 'inspections'
    | 'slaughter'
    | 'forms'
    | 'training'
    | 'trainee-sheet'
    | 'employees'
    | 'sbert'
    | 'activity';

const FaStopwatch = () => (
    <svg viewBox="0 0 448 512" aria-hidden="true">
        <path d="M176 0c-17.7 0-32 14.3-32 32s14.3 32 32 32h16V98.4C92.3 113.8 16 200 16 304c0 114.9 93.1 208 208 208s208-93.1 208-208c0-41.8-12.3-80.7-33.5-113.2l24.1-24.1c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L355.7 143c-28.1-23-62.2-38.8-99.7-44.6V64h16c17.7 0 32-14.3 32-32s-14.3-32-32-32H176zm72 192v112c0 13.3-10.7 24-24 24s-24-10.7-24-24V192c0-13.3 10.7-24 24-24s24 10.7 24 24z" />
    </svg>
);

const ROLE_MEANINGS: Record<'BASIC' | 'RAT' | 'ATT', string> = {
    BASIC: 'Basic Butchery Training',
    RAT: 'Regular Advance Training',
    ATT: 'Advance Trainee for Trade Test',
};

const TRACK_ORDER: Record<'BASIC' | 'RAT' | 'ATT', number> = {
    BASIC: 1,
    RAT: 2,
    ATT: 3,
};

/* Font Awesome 6 Free Solid Icons */
const FaChartPie = () => (
    <svg viewBox="0 0 576 512" aria-hidden="true">
        <path d="M304 240V16.6c0-9 7-16.6 16-16.6C443.7 0 544 100.3 544 224c0 9-7.6 16-16.6 16H304zM32 272C32 150.7 122.1 50.3 239 34.3c9.2-1.3 17 6.1 17 15.4V288L412.5 444.5c6.7 6.7 6.2 17.7-1.5 23.1C371.8 495.6 323.8 512 272 512C139.5 512 32 404.6 32 272zm526.4 16c9.3 0 16.6 7.8 15.4 17c-7.7 55.9-34.6 105.6-73.9 142.3c-6 5.6-15.4 5.2-21.2-.7L320 288H558.4z" />
    </svg>
);

const FaChartColumn = () => (
    <svg viewBox="0 0 512 512" aria-hidden="true">
        <path d="M32 32c17.7 0 32 14.3 32 32V400c0 8.8 7.2 16 16 16H480c17.7 0 32 14.3 32 32s-14.3 32-32 32H80c-44.2 0-80-35.8-80-80V64C0 46.3 14.3 32 32 32zm96 256c0-17.7 14.3-32 32-32s32 14.3 32 32v64c0 17.7-14.3 32-32 32s-32-14.3-32-32V288zm128-96c0-17.7 14.3-32 32-32s32 14.3 32 32V352c0 17.7-14.3 32-32 32s-32-14.3-32-32V192zm128-64c0-17.7 14.3-32 32-32s32 14.3 32 32V352c0 17.7-14.3 32-32 32s-32-14.3-32-32V128z" />
    </svg>
);

const FaClipboardCheck = () => (
    <svg viewBox="0 0 384 512" aria-hidden="true">
        <path d="M192 0c-41.8 0-77.4 26.7-90.5 64H64C28.7 64 0 92.7 0 128V448c0 35.3 28.7 64 64 64H320c35.3 0 64-28.7 64-64V128c0-35.3-28.7-64-64-64H282.5C269.4 26.7 233.8 0 192 0zm0 64a32 32 0 1 1 0 64 32 32 0 1 1 0-64zM305 273L177 401c-9.4 9.4-24.6 9.4-33.9 0L79 337c-9.4-9.4-9.4-24.6 0-33.9s24.6-9.4 33.9 0l47 47L271 239c9.4-9.4 24.6-9.4 33.9 0s9.4 24.6 0 33.9z" />
    </svg>
);

const FaCow = () => (
    <svg viewBox="0 0 640 512" aria-hidden="true">
        <path d="M96 224v32V416c0 17.7 14.3 32 32 32h32c17.7 0 32-14.3 32-32V327.8c9.9 6.6 20.6 12 32 16.1V368c0 8.8 7.2 16 16 16s16-7.2 16-16V351.1c5.3 .6 10.6 .9 16 .9s10.7-.3 16-.9V368c0 8.8 7.2 16 16 16s16-7.2 16-16V343.8c11.4-4 22.1-9.4 32-16.1V416c0 17.7 14.3 32 32 32h32c17.7 0 32-14.3 32-32V256l32 32v49.5c0 9.5 2.8 18.7 8.1 26.6L530 427c8.8 13.1 23.5 21 39.3 21c22.5 0 41.9-15.9 46.3-38l20.3-101.6c2.6-13-.3-26.5-8-37.3l-3.9-5.5V184c0-13.3-10.7-24-24-24s-24 10.7-24 24v14.4l-52.9-74.1C496 86.5 452.4 64 405.9 64H272 256 192 144C77.7 64 24 117.7 24 184v54C9.4 249.8 0 267.8 0 288v17.6c0 8 6.4 14.4 14.4 14.4C46.2 320 72 294.2 72 262.4V256 224 184c0-24.3 12.1-45.8 30.5-58.9C98.3 135.9 96 147.7 96 160v64zM560 336a16 16 0 1 1 32 0 16 16 0 1 1 -32 0zM166.6 166.6c-4.2-4.2-6.6-10-6.6-16c0-12.5 10.1-22.6 22.6-22.6H361.4c12.5 0 22.6 10.1 22.6 22.6c0 6-2.4 11.8-6.6 16l-23.4 23.4C332.2 211.8 302.7 224 272 224s-60.2-12.2-81.9-33.9l-23.4-23.4z" />
    </svg>
);

const FaFileSignature = () => (
    <svg viewBox="0 0 576 512" aria-hidden="true">
        <path d="M64 0C28.7 0 0 28.7 0 64V448c0 35.3 28.7 64 64 64H320c35.3 0 64-28.7 64-64V428.7c-2.7 1.1-5.4 2-8.2 2.7l-60.1 15c-3 .7-6 1.2-9 1.4c-.9 .1-1.8 .2-2.7 .2H240c-6.1 0-11.6-3.4-14.3-8.8l-8.8-17.7c-1.7-3.4-5.1-5.5-8.8-5.5s-7.2 2.1-8.8 5.5l-8.8 17.7c-2.9 5.9-9.2 9.4-15.7 8.8s-12.1-5.1-13.9-11.3L144 381l-9.8 32.8c-6.1 20.3-24.8 34.2-46 34.2H80c-8.8 0-16-7.2-16-16s7.2-16 16-16h8.2c7.1 0 13.3-4.6 15.3-11.4l14.9-49.5c3.4-11.3 13.8-19.1 25.6-19.1s22.2 7.8 25.6 19.1l11.6 38.6c7.4-6.2 16.8-9.7 26.8-9.7c15.9 0 30.4 9 37.5 23.2l4.4 8.8h8.9c-3.1-8.8-3.7-18.4-1.4-27.8l15-60.1c2.8-11.3 8.6-21.5 16.8-29.7L384 203.6V160H256c-17.7 0-32-14.3-32-32V0H64zM256 0V128H384L256 0zM549.8 139.7c-15.6-15.6-40.9-15.6-56.6 0l-29.4 29.4 71 71 29.4-29.4c15.6-15.6 15.6-40.9 0-56.6l-14.4-14.4zM311.9 321c-4.1 4.1-7 9.2-8.4 14.9l-15 60.1c-1.4 5.5 .2 11.2 4.2 15.2s9.7 5.6 15.2 4.2l60.1-15c5.6-1.4 10.8-4.3 14.9-8.4L512.1 262.7l-71-71L311.9 321z" />
    </svg>
);

const FaGraduationCap = () => (
    <svg viewBox="0 0 640 512" aria-hidden="true">
        <path d="M320 32c-8.1 0-16.1 1.4-23.7 4.1L15.8 137.4C6.3 140.9 0 149.9 0 160s6.3 19.1 15.8 22.6l57.9 20.9C57.3 229.3 48 259.8 48 291.9v28.1c0 28.4-10.8 57.7-22.3 80.8c-6.5 13-13.9 25.8-22.5 37.6C0 442.7-.9 448.3 .9 453.4s6 8.9 11.2 10.2l64 16c4.2 1.1 8.7 .3 12.4-2s6.3-6.1 7.1-10.4c8.6-42.8 4.3-81.2-2.1-108.7C90.3 344.3 86 329.8 80 316.5V291.9c0-30.2 10.2-58.7 27.9-81.5c12.9-15.5 29.6-28 49.2-35.7l157-61.7c8.2-3.2 17.5 .8 20.7 9s-.8 17.5-9 20.7l-157 61.7c-12.4 4.9-23.3 12.4-32.2 21.6l159.6 57.6c7.6 2.7 15.6 4.1 23.7 4.1s16.1-1.4 23.7-4.1L624.2 182.6c9.5-3.4 15.8-12.5 15.8-22.6s-6.3-19.1-15.8-22.6L343.7 36.1C336.1 33.4 328.1 32 320 32zM128 408c0 35.3 86 72 192 72s192-36.7 192-72L496.7 262.6 354.5 314c-11.1 4-22.8 6-34.5 6s-23.5-2-34.5-6L143.3 262.6 128 408z" />
    </svg>
);

const FaCalendarDays = () => (
    <svg viewBox="0 0 448 512" aria-hidden="true">
        <path d="M128 0c17.7 0 32 14.3 32 32V64H288V32c0-17.7 14.3-32 32-32s32 14.3 32 32V64h48c26.5 0 48 21.5 48 48v48H0V112C0 85.5 21.5 64 48 64H96V32c0-17.7 14.3-32 32-32zM0 192H448V464c0 26.5-21.5 48-48 48H48c-26.5 0-48-21.5-48-48V192zm64 80v32c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V272c0-8.8-7.2-16-16-16H80c-8.8 0-16 7.2-16 16zm128 0v32c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V272c0-8.8-7.2-16-16-16H208c-8.8 0-16 7.2-16 16zm144-16c-8.8 0-16 7.2-16 16v32c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V272c0-8.8-7.2-16-16-16H336zM64 400v32c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V400c0-8.8-7.2-16-16-16H80c-8.8 0-16 7.2-16 16zm144-16c-8.8 0-16 7.2-16 16v32c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V400c0-8.8-7.2-16-16-16H208zm112 16v32c0 8.8 7.2 16 16 16h32c8.8 0 16-7.2 16-16V400c0-8.8-7.2-16-16-16H336c-8.8 0-16 7.2-16 16z" />
    </svg>
);

const FaMagnifyingGlass = () => (
    <svg viewBox="0 0 512 512" aria-hidden="true">
        <path d="M416 208c0 45.9-14.9 88.3-40 122.7L502.6 457.4c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L330.7 376c-34.4 25.2-76.8 40-122.7 40C93.1 416 0 322.9 0 208S93.1 0 208 0S416 93.1 416 208zM208 352a144 144 0 1 0 0-288 144 144 0 1 0 0 288z" />
    </svg>
);

const FaClockRotateLeft = () => (
    <svg viewBox="0 0 512 512" aria-hidden="true">
        <path d="M75 75L41 41C25.9 25.9 0 36.6 0 57.9V168c0 13.3 10.7 24 24 24H134.1c21.4 0 32.1-25.9 17-41l-30.8-30.8C155 85.5 203 64 256 64c106 0 192 86 192 192s-86 192-192 192c-40.8 0-78.6-12.7-109.7-34.4c-14.5-10.1-34.4-6.6-44.6 7.9s-6.6 34.4 7.9 44.6C151.2 495 201.7 512 256 512c141.4 0 256-114.6 256-256S397.4 0 256 0C185.3 0 121.3 28.7 75 75zm181 53c-13.3 0-24 10.7-24 24V256c0 6.4 2.5 12.5 7 17l72 72c9.4 9.4 24.6 9.4 33.9 0s9.4-24.6 0-33.9l-65-65V152c0-13.3-10.7-24-24-24z" />
    </svg>
);

const FaRightFromBracket = () => (
    <svg viewBox="0 0 512 512" aria-hidden="true">
        <path d="M377.9 105.9L500.7 228.7c7.2 7.2 11.3 17.1 11.3 27.3s-4.1 20.1-11.3 27.3L377.9 406.1c-6.4 6.4-15 9.9-24 9.9c-18.7 0-33.9-15.2-33.9-33.9l0-62.1-128 0c-17.7 0-32-14.3-32-32l0-64c0-17.7 14.3-32 32-32l128 0 0-62.1c0-18.7 15.2-33.9 33.9-33.9c9 0 17.6 3.6 24 9.9zM160 96L96 96c-17.7 0-32 14.3-32 32l0 256c0 17.7 14.3 32 32 32l64 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-64 0c-53 0-96-43-96-96L0 128C0 75 43 32 96 32l64 0c17.7 0 32 14.3 32 32s-14.3 32-32 32z" />
    </svg>
);

function formatTitleCaseName(name: string): string {
    return name
        .replace(/[._-]+/g, ' ')
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');
}

function getInitials(formattedName: string): string {
    const parts = formattedName.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'TR';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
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

const TRAINEE_TAB_PROPS: Record<TraineeTabId, string[]> = {
    'trainee-dashboard': ['myTrainingRecords', 'myForms', 'myActivityLogs'],
    stdr: ['stdrRecords', 'users'],
    inspections: ['meatInspections'],
    slaughter: ['speciesPrices', 'slaughterBatches'],
    forms: ['requiredForms'],
    training: ['trainingEvaluations'],
    'trainee-sheet': ['myTraineeSheet'],
    employees: ['users'],
    sbert: ['documents'],
    activity: ['activityLogs'],
};

const TRAINEE_TAB_LABELS: Record<TraineeTabId, string> = {
    'trainee-dashboard': 'Trainee Dashboard',
    stdr: 'STDR Analytics',
    inspections: 'Meat Inspection Records',
    slaughter: 'Slaughterhouse Records',
    forms: 'Required & Pending Forms',
    training: 'BASIC, RAT, ATT Training',
    'trainee-sheet': 'Time Recording & Violations',
    employees: 'Employees & Schedules',
    sbert: 'Upload & SBERT Search',
    activity: 'System Activity',
};

export default function TraineePortal(props: TraineePortalPageProps) {
    const { traineeProfile } = props;
    const myTrainingRecords = props.myTrainingRecords ?? [];
    const myForms = props.myForms ?? [];
    const myActivityLogs = props.myActivityLogs ?? [];
    const displayName = formatTitleCaseName(traineeProfile.name);

    const isTabReady = useCallback(
        (tab: TraineeTabId): boolean => {
            switch (tab) {
                case 'trainee-dashboard':
                    return (
                        props.myTrainingRecords !== undefined &&
                        props.myForms !== undefined &&
                        props.myActivityLogs !== undefined
                    );
                case 'stdr':
                    return (
                        props.stdrRecords !== undefined &&
                        props.users !== undefined
                    );
                case 'inspections':
                    return props.meatInspections !== undefined;
                case 'slaughter':
                    return (
                        props.speciesPrices !== undefined &&
                        props.slaughterBatches !== undefined
                    );
                case 'forms':
                    return props.requiredForms !== undefined;
                case 'training':
                    return props.trainingEvaluations !== undefined;
                case 'trainee-sheet':
                    return props.myTraineeSheet !== undefined;
                case 'employees':
                    return props.users !== undefined;
                case 'sbert':
                    return props.documents !== undefined;
                case 'activity':
                    return props.activityLogs !== undefined;
            }
        },
        [props],
    );

    const {
        activeTab,
        loadingTab,
        selectTab: setActiveTab,
        prefetchTab,
    } = useLazyTab<TraineeTabId>({
        basePath: '/trainee',
        defaultTab: 'trainee-dashboard',
        initialTab: props.initialTab,
        tabProps: TRAINEE_TAB_PROPS,
        isTabReady,
    });
    const [showChangePw, setShowChangePw] = useState(false);
    const [mobileNavOpen, setMobileNavOpen] = useState(false);
    const closeMobileNav = useCallback(() => setMobileNavOpen(false), []);
    useMobileDrawerLock(mobileNavOpen, closeMobileNav);
    const [loggingOut, setLoggingOut] = useState(false);

    const grantedSet = useMemo(
        () => new Set(props.grantedPermissions),
        [props.grantedPermissions],
    );

    const activeTraining = useMemo(() => {
        if (myTrainingRecords.length === 0) return null;
        return (
            myTrainingRecords.find((r) => r.is_active_role) ??
            myTrainingRecords[myTrainingRecords.length - 1]
        );
    }, [myTrainingRecords]);

    const sortedTraining = useMemo(
        () =>
            myTrainingRecords
                .slice()
                .sort(
                    (a, b) =>
                        TRACK_ORDER[a.training_role] -
                        TRACK_ORDER[b.training_role],
                ),
        [myTrainingRecords],
    );

    const pendingFormsCount = useMemo(
        () => myForms.filter((f) => f.approval_status !== 'Approved').length,
        [myForms],
    );

    const navGroups = useMemo(() => {
        const coreItems: Array<{
            id: TraineeTabId;
            label: ReactNode;
            nowrap?: boolean;
            icon: () => ReactNode;
        }> = [
            {
                id: 'trainee-dashboard',
                label: 'Dashboard',
                nowrap: true,
                icon: FaChartPie,
            },
        ];

        if (grantedSet.has('dashboard.access')) {
            coreItems.push({
                id: 'stdr',
                label: 'STDR Analytics',
                nowrap: true,
                icon: FaChartColumn,
            });
        }

        if (grantedSet.has('inspections.access')) {
            coreItems.push({
                id: 'inspections',
                label: (
                    <>
                        Meat Inspection
                        <br />
                        Records
                    </>
                ),
                icon: FaClipboardCheck,
            });
        }

        if (grantedSet.has('slaughter.access')) {
            coreItems.push({
                id: 'slaughter',
                label: (
                    <>
                        Slaughterhouse
                        <br />
                        Records
                    </>
                ),
                icon: FaCow,
            });
        }

        const personnelItems: Array<{
            id: TraineeTabId;
            label: ReactNode;
            nowrap?: boolean;
            icon: () => ReactNode;
        }> = [];

        if (grantedSet.has('forms.access') || grantedSet.has('forms.approve')) {
            personnelItems.push({
                id: 'forms',
                label: (
                    <>
                        Required &amp; Pending
                        <br />
                        Forms
                    </>
                ),
                icon: FaFileSignature,
            });
        }

        if (grantedSet.has('training.access')) {
            personnelItems.push({
                id: 'training',
                label: (
                    <>
                        BASIC, RAT, ATT
                        <br />
                        Training
                    </>
                ),
                icon: FaGraduationCap,
            });
        }

        personnelItems.push({
            id: 'trainee-sheet',
            label: (
                <>
                    Time Recording &amp;
                    <br />
                    Violations
                </>
            ),
            icon: FaStopwatch,
        });

        if (grantedSet.has('employees.access')) {
            personnelItems.push({
                id: 'employees',
                label: 'Employees & Schedules',
                nowrap: true,
                icon: FaCalendarDays,
            });
        }

        const adminItems: Array<{
            id: TraineeTabId;
            label: ReactNode;
            nowrap?: boolean;
            icon: () => ReactNode;
        }> = [];

        if (grantedSet.has('sbert.access')) {
            adminItems.push({
                id: 'sbert',
                label: 'Upload & SBERT Search',
                nowrap: true,
                icon: FaMagnifyingGlass,
            });
        }

        if (grantedSet.has('activity.access')) {
            adminItems.push({
                id: 'activity',
                label: 'System Activity',
                nowrap: true,
                icon: FaClockRotateLeft,
            });
        }

        return [
            { label: 'Core Operations', items: coreItems },
            { label: 'Personnel & Compliance', items: personnelItems },
            { label: 'Administration & NLP', items: adminItems },
        ].filter((g) => g.items.length > 0);
    }, [grantedSet]);

    const handleLogout = () => {
        if (loggingOut) return;
        setLoggingOut(true);
        router.post('/logout', {}, { onFinish: () => setLoggingOut(false) });
    };

    const handleStdrNavigate = (tab: NavTabId) => {
        if (tab === 'dashboard') {
            setActiveTab('trainee-dashboard');
            return;
        }
        if (tab === 'inspections' && grantedSet.has('inspections.access')) {
            setActiveTab('inspections');
        } else if (tab === 'slaughter' && grantedSet.has('slaughter.access')) {
            setActiveTab('slaughter');
        } else if (
            tab === 'forms' &&
            (grantedSet.has('forms.access') || grantedSet.has('forms.approve'))
        ) {
            setActiveTab('forms');
        } else if (tab === 'training' && grantedSet.has('training.access')) {
            setActiveTab('training');
        } else if (tab === 'employees' && grantedSet.has('employees.access')) {
            setActiveTab('employees');
        } else if (tab === 'sbert' && grantedSet.has('sbert.access')) {
            setActiveTab('sbert');
        } else if (tab === 'activity' && grantedSet.has('activity.access')) {
            setActiveTab('activity');
        }
    };

    return (
        <>
            <Head title="Trainee Portal · Digos City Slaughterhouse" />

            <div className="sa-shell">
                <div className="sa-layout">
                    <header className="sa-mobile-header">
                        <div className="sa-mobile-brand">
                            <strong>Digos City Slaughterhouse</strong>
                            <span>Trainee Portal</span>
                        </div>
                        <button
                            type="button"
                            className="sa-mobile-menu-btn"
                            aria-label="Open navigation menu"
                            onClick={() => setMobileNavOpen(true)}
                        >
                            <svg viewBox="0 0 448 512" aria-hidden="true">
                                <path d="M0 96C0 78.3 14.3 64 32 64H416c17.7 0 32 14.3 32 32s-14.3 32-32 32H32C14.3 128 0 113.7 0 96zM0 256c0-17.7 14.3-32 32-32H416c17.7 0 32 14.3 32 32s-14.3 32-32 32H32c-17.7 0-32-14.3-32-32zM448 416c0 17.7-14.3 32-32 32H32c-17.7 0-32-14.3-32-32s14.3-32 32-32H416c17.7 0 32 14.3 32 32z" />
                            </svg>
                        </button>
                    </header>

                    {mobileNavOpen && (
                        <div
                            className="sa-mobile-backdrop"
                            aria-hidden="true"
                            onClick={() => setMobileNavOpen(false)}
                        />
                    )}

                    {/* OBSIDIAN BLACK + SAPPHIRE BLUE SIDEBAR (SPATIE-FILTERED) */}
                    <aside
                        className={`sa-sidebar${mobileNavOpen ? ' open' : ''}`}
                    >
                        <div className="sa-sidebar-brand">
                            <div>
                                <h2>
                                    Digos City
                                    <br />
                                    Slaughterhouse
                                </h2>
                                <span>Trainee Portal</span>
                            </div>
                            <button
                                type="button"
                                className="sa-mobile-close-btn"
                                aria-label="Close navigation menu"
                                onClick={() => setMobileNavOpen(false)}
                            >
                                ✕
                            </button>
                        </div>

                        <nav
                            className="sa-sidebar-nav"
                            aria-label="Trainee Navigation"
                        >
                            {navGroups.map((group) => (
                                <div className="sa-nav-group" key={group.label}>
                                    <span className="sa-nav-group-label">
                                        {group.label}
                                    </span>
                                    {group.items.map((item) => {
                                        const Icon = item.icon;
                                        return (
                                            <button
                                                key={item.id}
                                                type="button"
                                                className={`sa-nav-item${activeTab === item.id ? ' active' : ''}${item.nowrap ? ' whitespace-nowrap' : ''}`}
                                                onMouseEnter={() =>
                                                    prefetchTab(item.id)
                                                }
                                                onFocus={() =>
                                                    prefetchTab(item.id)
                                                }
                                                onClick={() => {
                                                    setActiveTab(item.id);
                                                    setMobileNavOpen(false);
                                                }}
                                            >
                                                <span className="sa-nav-icon">
                                                    <Icon />
                                                </span>
                                                <span>{item.label}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            ))}
                        </nav>

                        <div className="sa-sidebar-footer">
                            <div className="sa-user-card">
                                <div className="sa-avatar">
                                    {getInitials(displayName)}
                                </div>
                                <div className="sa-user-info">
                                    <strong>{displayName}</strong>
                                    <span>Trainee</span>
                                </div>
                            </div>

                            <button
                                type="button"
                                className="sa-logout-btn"
                                disabled={loggingOut}
                                onClick={handleLogout}
                            >
                                {loggingOut ? (
                                    <ButtonSpinner />
                                ) : (
                                    <FaRightFromBracket />
                                )}
                                <span>
                                    {loggingOut ? 'Logging out...' : 'Log Out'}
                                </span>
                            </button>
                        </div>
                    </aside>

                    {/* RIGHT MAIN WORKSPACE */}
                    <main className="sa-main">
                        {loadingTab === activeTab || !isTabReady(activeTab) ? (
                            <TabLoadingPanel
                                label={TRAINEE_TAB_LABELS[activeTab]}
                            />
                        ) : (
                            <>
                        {activeTab === 'trainee-dashboard' && (
                            <div className="flex min-h-0 flex-1 flex-col gap-4">
                                <div className="sa-tab-header">
                                    <h2>Trainee Dashboard</h2>
                                    <button
                                        type="button"
                                        className="sa-btn-light px-3 py-1.5 text-xs"
                                        onClick={() =>
                                            setShowChangePw((v) => !v)
                                        }
                                    >
                                        Change Password
                                    </button>
                                </div>

                                {showChangePw && (
                                    <ChangePasswordPanel
                                        onClose={() => setShowChangePw(false)}
                                    />
                                )}

                                {/* TOP 4 KPI CARDS */}
                                <section className="sa-kpi-strip">
                                    <div
                                        className={`sa-kpi-card${grantedSet.has('training.access') ? '' : ' cursor-default'}`}
                                        onClick={() => {
                                            if (
                                                grantedSet.has(
                                                    'training.access',
                                                )
                                            ) {
                                                setActiveTab('training');
                                            }
                                        }}
                                    >
                                        <div className="sa-kpi-top">
                                            <span className="sa-kpi-label">
                                                Current Track
                                            </span>
                                        </div>
                                        <strong className="sa-kpi-number text-xl">
                                            {activeTraining?.training_role ||
                                                'BASIC'}
                                        </strong>
                                        <span className="sa-kpi-sub">
                                            {
                                                ROLE_MEANINGS[
                                                    activeTraining?.training_role ??
                                                        'BASIC'
                                                ]
                                            }
                                        </span>
                                    </div>

                                    <div className="sa-kpi-card cursor-default">
                                        <div className="sa-kpi-top">
                                            <span className="sa-kpi-label">
                                                {activeTraining?.training_role ===
                                                'BASIC'
                                                    ? 'BASIC Standing'
                                                    : 'IELTS & Evaluation'}
                                            </span>
                                        </div>
                                        <strong className="sa-kpi-number sa-tabular text-xl">
                                            {activeTraining?.training_role ===
                                            'BASIC'
                                                ? activeTraining.grade ||
                                                  'Pending'
                                                : activeTraining?.ielts_grade ||
                                                  'Pending'}
                                        </strong>
                                        <span className="sa-kpi-sub sa-tabular">
                                            {activeTraining?.training_role ===
                                            'BASIC'
                                                ? `Tissue: ${activeTraining.tissue_test}`
                                                : `Score: ${activeTraining?.ielts_tracker || '—'} · Tissue: ${activeTraining?.tissue_test || 'Pending'}`}
                                        </span>
                                    </div>

                                    <div
                                        className={`sa-kpi-card${grantedSet.has('employees.access') ? '' : ' cursor-default'}`}
                                        onClick={() => {
                                            if (
                                                grantedSet.has(
                                                    'employees.access',
                                                )
                                            ) {
                                                setActiveTab('employees');
                                            }
                                        }}
                                    >
                                        <div className="sa-kpi-top">
                                            <span className="sa-kpi-label">
                                                Assigned Station
                                            </span>
                                        </div>
                                        <strong className="sa-kpi-number text-lg">
                                            {traineeProfile.station}
                                        </strong>
                                        <span className="sa-kpi-sub sa-tabular">
                                            {traineeProfile.work_schedule}
                                        </span>
                                    </div>

                                    <div
                                        className={`sa-kpi-card${grantedSet.has('forms.access') ? '' : ' cursor-default'}`}
                                        onClick={() => {
                                            if (
                                                grantedSet.has('forms.access')
                                            ) {
                                                setActiveTab('forms');
                                            }
                                        }}
                                    >
                                        <div className="sa-kpi-top">
                                            <span className="sa-kpi-label">
                                                My Pending Forms
                                            </span>
                                        </div>
                                        <strong className="sa-kpi-number sa-tabular">
                                            {pendingFormsCount}
                                        </strong>
                                        <span className="sa-kpi-sub sa-tabular">
                                            {myForms.length} total assigned
                                            forms
                                        </span>
                                    </div>
                                </section>

                                {/* 2-COLUMN WORKSPACE */}
                                <section className="grid min-h-0 flex-1 grid-cols-1 gap-4 xl:grid-cols-12">
                                    {/* LEFT: MY TRAINING EVALUATIONS + MY FORMS */}
                                    <div className="flex min-h-0 flex-col gap-4 xl:col-span-7">
                                        <div className="sa-module-box flex flex-1 flex-col gap-3">
                                            <div className="sa-module-box-header">
                                                <h3>
                                                    My Training Evaluations
                                                    (BASIC · RAT · ATT)
                                                </h3>
                                                {grantedSet.has(
                                                    'training.access',
                                                ) && (
                                                    <button
                                                        type="button"
                                                        className="sa-btn-light px-3 py-1.5 text-xs"
                                                        onClick={() =>
                                                            setActiveTab(
                                                                'training',
                                                            )
                                                        }
                                                    >
                                                        My Records
                                                    </button>
                                                )}
                                            </div>

                                            <div className="sa-table-wrap flex-1">
                                                <table className="sa-table">
                                                    <thead>
                                                        <tr>
                                                            <th>Track</th>
                                                            <th>Tissue</th>
                                                            <th>Criteria</th>
                                                            <th>Attempt</th>
                                                            <th>Evaluated</th>
                                                            <th>Status</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {sortedTraining.map(
                                                            (rec) => {
                                                                const statusText =
                                                                    rec.eval_count ===
                                                                    0
                                                                        ? 'Pending'
                                                                        : rec.grade ||
                                                                          rec.evaluation ||
                                                                          rec.status ||
                                                                          'Pending';
                                                                return (
                                                                    <tr
                                                                        key={
                                                                            rec.id
                                                                        }
                                                                    >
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
                                                                                    ·
                                                                                    Kill
                                                                                    Floor:{' '}
                                                                                    <strong>
                                                                                        {
                                                                                            rec.kill_floor
                                                                                        }
                                                                                    </strong>
                                                                                </span>
                                                                            )}
                                                                            {rec.training_role ===
                                                                                'RAT' && (
                                                                                <span>
                                                                                    Enh:{' '}
                                                                                    <strong>
                                                                                        {
                                                                                            rec.enhancement
                                                                                        }
                                                                                    </strong>{' '}
                                                                                    ·
                                                                                    IELTS:{' '}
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
                                                                                    PPT:{' '}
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
                                                                                    Imp:{' '}
                                                                                    <strong>
                                                                                        {
                                                                                            rec.improvement
                                                                                        }
                                                                                    </strong>{' '}
                                                                                    ·
                                                                                    IELTS:{' '}
                                                                                    <strong>
                                                                                        {
                                                                                            rec.ielts_tracker
                                                                                        }
                                                                                    </strong>{' '}
                                                                                    ·
                                                                                    Viol:{' '}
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
                                                                                {
                                                                                    statusText
                                                                                }
                                                                            </span>
                                                                        </td>
                                                                    </tr>
                                                                );
                                                            },
                                                        )}
                                                        {sortedTraining.length ===
                                                            0 && (
                                                            <tr>
                                                                <td
                                                                    colSpan={6}
                                                                    className="py-6 text-center text-xs text-[#667085]"
                                                                >
                                                                    No training
                                                                    evaluations
                                                                    recorded
                                                                    yet.
                                                                </td>
                                                            </tr>
                                                        )}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>

                                        <div className="sa-module-box flex flex-1 flex-col gap-3">
                                            <div className="sa-module-box-header">
                                                <h3>
                                                    My Required &amp; Pending
                                                    Forms
                                                </h3>
                                                {grantedSet.has(
                                                    'forms.access',
                                                ) && (
                                                    <button
                                                        type="button"
                                                        className="sa-btn-dark px-3 py-1.5 text-xs"
                                                        onClick={() =>
                                                            setActiveTab(
                                                                'forms',
                                                            )
                                                        }
                                                    >
                                                        Submit / Resubmit
                                                    </button>
                                                )}
                                            </div>

                                            <div className="sa-table-wrap flex-1">
                                                <table className="sa-table">
                                                    <thead>
                                                        <tr>
                                                            <th>Code</th>
                                                            <th>Title</th>
                                                            <th>Date</th>
                                                            <th>Status</th>
                                                            <th>MI Approval</th>
                                                            <th>Reviewed By</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {myForms.map((f) => (
                                                            <tr key={f.id}>
                                                                <td className="sa-tabular font-bold">
                                                                    {
                                                                        f.form_code
                                                                    }
                                                                </td>
                                                                <td className="font-semibold">
                                                                    <div>
                                                                        {
                                                                            f.title
                                                                        }
                                                                    </div>
                                                                    {f.file_path && (
                                                                        <a
                                                                            href={`/storage/${f.file_path}`}
                                                                            target="_blank"
                                                                            rel="noreferrer"
                                                                            className="mt-0.5 inline-block text-xs font-semibold text-[#0b4399] hover:underline"
                                                                        >
                                                                            View
                                                                            File
                                                                        </a>
                                                                    )}
                                                                </td>
                                                                <td className="sa-tabular">
                                                                    {f.due_date}
                                                                </td>
                                                                <td>
                                                                    <span
                                                                        className={`sa-tag ${
                                                                            f.status ===
                                                                            'Submitted'
                                                                                ? 'green'
                                                                                : f.status ===
                                                                                    'Pending'
                                                                                  ? 'blue'
                                                                                  : 'red'
                                                                        }`}
                                                                    >
                                                                        {
                                                                            f.status
                                                                        }
                                                                    </span>
                                                                </td>
                                                                <td>
                                                                    <span
                                                                        className={`sa-tag ${
                                                                            f.approval_status ===
                                                                            'Approved'
                                                                                ? 'green'
                                                                                : f.approval_status ===
                                                                                    'Not Approved'
                                                                                  ? 'red'
                                                                                  : 'gray'
                                                                        }`}
                                                                    >
                                                                        {
                                                                            f.approval_status
                                                                        }
                                                                    </span>
                                                                </td>
                                                                <td className="text-xs text-[#475467]">
                                                                    <div>
                                                                        {f.approved_by ||
                                                                            'Pending MI Review'}
                                                                    </div>
                                                                    {f.remarks && (
                                                                        <div className="mt-0.5 text-[11px] text-[#b42318]">
                                                                            Note:{' '}
                                                                            {
                                                                                f.remarks
                                                                            }
                                                                        </div>
                                                                    )}
                                                                </td>
                                                            </tr>
                                                        ))}
                                                        {myForms.length ===
                                                            0 && (
                                                            <tr>
                                                                <td
                                                                    colSpan={6}
                                                                    className="py-6 text-center text-xs text-[#667085]"
                                                                >
                                                                    No forms
                                                                    assigned.
                                                                </td>
                                                            </tr>
                                                        )}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    </div>

                                    {/* RIGHT: MY ATTENDANCE & TRAINING LOGS */}
                                    <div className="sa-module-box flex min-h-0 flex-col gap-3 xl:col-span-5">
                                        <div className="sa-module-box-header">
                                            <h3>My Attendance &amp; Logs</h3>
                                        </div>

                                        <div className="sa-table-wrap flex-1">
                                            <table className="sa-table">
                                                <thead>
                                                    <tr>
                                                        <th>Activity</th>
                                                        <th>Time In</th>
                                                        <th>Time Out</th>
                                                        <th>Status</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {myActivityLogs.map(
                                                        (log) => (
                                                            <tr key={log.id}>
                                                                <td>
                                                                    <div className="font-semibold text-[#111318]">
                                                                        {
                                                                            log.module
                                                                        }
                                                                    </div>
                                                                    <div className="mt-0.5 text-xs text-[#667085]">
                                                                        {
                                                                            log.activity
                                                                        }
                                                                    </div>
                                                                </td>
                                                                <td className="sa-tabular whitespace-nowrap">
                                                                    {
                                                                        log.time_in
                                                                    }
                                                                </td>
                                                                <td className="sa-tabular whitespace-nowrap">
                                                                    {
                                                                        log.time_out
                                                                    }
                                                                </td>
                                                                <td>
                                                                    <span
                                                                        className={`sa-tag ${
                                                                            log.status ===
                                                                            'On Duty'
                                                                                ? 'green'
                                                                                : 'gray'
                                                                        }`}
                                                                    >
                                                                        {
                                                                            log.status
                                                                        }
                                                                    </span>
                                                                </td>
                                                            </tr>
                                                        ),
                                                    )}
                                                    {myActivityLogs.length ===
                                                        0 && (
                                                        <tr>
                                                            <td
                                                                colSpan={4}
                                                                className="py-6 text-center text-xs text-[#667085]"
                                                            >
                                                                No activity logs
                                                                yet.
                                                            </td>
                                                        </tr>
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                </section>
                            </div>
                        )}

                        {activeTab === 'stdr' &&
                            grantedSet.has('dashboard.access') && (
                                <StdrModule
                                    stdrRecords={props.stdrRecords ?? []}
                                    users={props.users ?? []}
                                    onNavigate={handleStdrNavigate}
                                />
                            )}

                        {activeTab === 'inspections' &&
                            grantedSet.has('inspections.access') && (
                                <StaffInspectionsModule
                                    inspections={props.meatInspections ?? []}
                                />
                            )}

                        {activeTab === 'slaughter' &&
                            grantedSet.has('slaughter.access') && (
                                <StaffSlaughterModule
                                    speciesPrices={props.speciesPrices ?? []}
                                    batches={props.slaughterBatches ?? []}
                                />
                            )}

                        {activeTab === 'forms' &&
                            (grantedSet.has('forms.access') ||
                                grantedSet.has('forms.approve')) && (
                                <StaffFormsModule
                                    forms={props.requiredForms ?? []}
                                    canApprove={grantedSet.has('forms.approve')}
                                    currentUserName={traineeProfile.name}
                                    onlyOwn
                                />
                            )}

                        {activeTab === 'training' &&
                            grantedSet.has('training.access') && (
                                <StaffTrainingViewer
                                    evaluations={
                                        props.trainingEvaluations ?? []
                                    }
                                />
                            )}

                        {activeTab === 'trainee-sheet' && (
                            <div className="flex flex-col gap-4">
                                <div className="sa-tab-header">
                                    <h2>My Time Recording &amp; Violations</h2>
                                </div>
                                <TraineeSheetReadOnly
                                    sheet={props.myTraineeSheet ?? null}
                                    traineeName={displayName}
                                />
                            </div>
                        )}

                        {activeTab === 'employees' &&
                            grantedSet.has('employees.access') && (
                                <EmployeesModule users={props.users ?? []} />
                            )}

                        {activeTab === 'sbert' &&
                            grantedSet.has('sbert.access') && (
                                <SbertDocumentsModule
                                    documents={props.documents ?? []}
                                    uploadUrl="/portal/documents"
                                />
                            )}

                        {activeTab === 'activity' &&
                            grantedSet.has('activity.access') && (
                                <SystemActivityModule
                                    logs={props.activityLogs ?? []}
                                />
                            )}
                            </>
                        )}
                    </main>
                </div>
            </div>
        </>
    );
}
