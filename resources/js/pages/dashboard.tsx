import { Head, router, usePage } from '@inertiajs/react';
import { type ReactNode, useCallback, useState } from 'react';
import { ButtonSpinner } from '@/components/ui/button-spinner';
import { TabLoadingPanel } from '@/components/ui/tab-loading-panel';
import { useLazyTab, useMobileDrawerLock } from '@/hooks/use-lazy-tab';
import {
    EmployeesModule,
    ManageUsersModule,
    SbertDocumentsModule,
    SystemActivityModule,
} from '@/components/super-admin/admin-nlp-activity';
import {
    MeatInspectionsModule,
    RequiredFormsModule,
    SlaughterhouseModule,
    TrainingModule,
} from '@/components/super-admin/operations-forms-training';
import StdrModule from '@/components/super-admin/stdr-module';
import type {
    NavTabId,
    SuperAdminPageProps,
} from '@/components/super-admin/types';

type AuthUser = {
    name?: string;
    email?: string;
    role?: string;
};

/* Font Awesome 6 Free Solid Icons matching reference design */
const FaChartPie = () => (
    <svg viewBox="0 0 576 512" aria-hidden="true">
        <path d="M304 240V16.6c0-9 7-16.6 16-16.6C443.7 0 544 100.3 544 224c0 9-7.6 16-16.6 16H304zM32 272C32 150.7 122.1 50.3 239 34.3c9.2-1.3 17 6.1 17 15.4V288L412.5 444.5c6.7 6.7 6.2 17.7-1.5 23.1C371.8 495.6 323.8 512 272 512C139.5 512 32 404.6 32 272zm526.4 16c9.3 0 16.6 7.8 15.4 17c-7.7 55.9-34.6 105.6-73.9 142.3c-6 5.6-15.4 5.2-21.2-.7L320 288H558.4z" />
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

const FaUsersGear = () => (
    <svg viewBox="0 0 640 512" aria-hidden="true">
        <path d="M144 160A80 80 0 1 0 144 0a80 80 0 1 0 0 160zm368 0A80 80 0 1 0 512 0a80 80 0 1 0 0 160zM0 298.7C0 310.4 9.6 320 21.3 320H234.7c.2 0 .4 0 .7 0c-26.6-23.5-43.3-57.8-43.3-96c0-7.6 .7-15 1.9-22.3c-13.6-6.3-28.7-9.7-44.6-9.7H106.7C47.8 192 0 239.8 0 298.7zM320 320c24 0 45.9-8.8 62.7-23.3c2.5-3.7 5.2-7.3 8-10.7c2.7-3.3 5.7-6.1 9-8.3C410 262.3 416 243.9 416 224c0-53-43-96-96-96s-96 43-96 96s43 96 96 96zm65.4 60.2c-10.3-5.9-18.1-16.2-20.8-28.2H261.3C187.7 352 128 411.7 128 485.3c0 14.7 11.9 26.7 26.7 26.7H455.2c-2.1-5.2-3.2-10.9-3.2-16.4v-3c-1.3-.7-2.7-1.5-4-2.3l-2.6 1.5c-16.8 9.7-40.5 8-54.7-9.7c-4.5-5.6-8.6-11.5-12.4-17.6l-.1-.2-.1-.2-2.4-4.1-.1-.2-.1-.2c-3.4-6.2-6.4-12.6-9-19.3c-8.2-21.2 2.2-42.6 19-52.3l2.7-1.5c0-.8 0-1.5 0-2.3s0-1.5 0-2.3l-2.7-1.5zM533.3 192H490.7c-15.9 0-31 3.5-44.6 9.7c1.3 7.2 1.9 14.7 1.9 22.3c0 17.4-3.5 33.9-9.7 49c2.5 .9 4.9 2 7.1 3.3l2.6 1.5c1.3-.8 2.6-1.6 4-2.3v-3c0-19.4 13.3-39.1 35.8-42.6c7.9-1.2 16-1.9 24.2-1.9s16.3 .6 24.2 1.9c22.5 3.5 35.8 23.2 35.8 42.6v3c1.3 .7 2.7 1.5 4 2.3l2.6-1.5c16.8-9.7 40.5-8 54.7 9.7c2.3 2.8 4.5 5.8 6.6 8.7c-2.1-57.1-49-102.7-106.6-102.7zm91.3 163.9c6.3-3.6 9.5-11.1 6.8-18c-2.1-5.5-4.6-10.8-7.4-15.9l-2.3-4c-3.1-5.1-6.5-9.9-10.2-14.5c-4.6-5.7-12.7-6.7-19-3L574.4 311c-8.9-7.6-19.1-13.6-30.4-17.6v-21c0-7.3-4.9-13.8-12.1-14.9c-6.5-1-13.1-1.5-19.9-1.5s-13.4 .5-19.9 1.5c-7.2 1.1-12.1 7.6-12.1 14.9v21c-11.2 4-21.5 10-30.4 17.6l-18.2-10.5c-6.3-3.6-14.4-2.6-19 3c-3.7 4.6-7.1 9.5-10.2 14.6l-2.3 3.9c-2.8 5.1-5.3 10.4-7.4 15.9c-2.6 6.8 .5 14.3 6.8 17.9l18.2 10.5c-1 5.7-1.6 11.6-1.6 17.6s.6 11.9 1.6 17.5l-18.2 10.5c-6.3 3.6-9.5 11.1-6.8 17.9c2.1 5.5 4.6 10.7 7.4 15.8l2.4 4.1c3 5.1 6.4 9.9 10.1 14.5c4.6 5.7 12.7 6.7 19 3L449.6 457c8.9 7.6 19.2 13.6 30.4 17.6v21c0 7.3 4.9 13.8 12.1 14.9c6.5 1 13.1 1.5 19.9 1.5s13.4-.5 19.9-1.5c7.2-1.1 12.1-7.6 12.1-14.9v-21c11.2-4 21.5-10 30.4-17.6l18.2 10.5c6.3 3.6 14.4 2.6 19-3c3.7-4.6 7.1-9.4 10.1-14.5l2.4-4.2c2.8-5.1 5.3-10.3 7.4-15.8c2.6-6.8-.5-14.3-6.8-17.9l-18.2-10.5c1-5.7 1.6-11.6 1.6-17.5s-.6-11.9-1.6-17.6l18.2-10.5zM472 384a40 40 0 1 1 80 0 40 40 0 1 1 -80 0z" />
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
        .map(
            (word) =>
                word.charAt(0).toUpperCase() + word.slice(1).toLowerCase(),
        )
        .join(' ');
}

function getInitials(formattedName: string): string {
    const parts = formattedName.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'SA';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const SUPER_ADMIN_TAB_PROPS: Record<NavTabId, string[]> = {
    dashboard: ['stdrRecords', 'users'],
    inspections: ['meatInspections'],
    slaughter: ['speciesPrices', 'slaughterBatches'],
    forms: ['requiredForms'],
    training: ['trainingEvaluations', 'traineeSheets', 'traineeOptions'],
    employees: ['users'],
    sbert: ['documents'],
    users: ['users'],
    activity: ['activityLogs'],
};

const SUPER_ADMIN_TAB_LABELS: Record<NavTabId, string> = {
    dashboard: 'Dashboard',
    inspections: 'Meat Inspection Records',
    slaughter: 'Slaughterhouse Records',
    forms: 'Required & Pending Forms',
    training: 'BASIC, RAT, ATT Training',
    employees: 'Employees & Schedules',
    sbert: 'Upload & SBERT Search',
    users: 'Manage Users & Roles',
    activity: 'System Activity',
};

export default function Dashboard(props: SuperAdminPageProps) {
    const isTabReady = useCallback(
        (tab: NavTabId): boolean => {
            switch (tab) {
                case 'dashboard':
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
                    return (
                        props.trainingEvaluations !== undefined &&
                        props.traineeSheets !== undefined &&
                        props.traineeOptions !== undefined
                    );
                case 'employees':
                case 'users':
                    return props.users !== undefined;
                case 'sbert':
                    return props.documents !== undefined;
                case 'activity':
                    return props.activityLogs !== undefined;
            }
        },
        [props],
    );

    const { activeTab, loadingTab, selectTab, prefetchTab } = useLazyTab<NavTabId>({
        basePath: '/dashboard',
        defaultTab: 'dashboard',
        initialTab: props.initialTab,
        tabProps: SUPER_ADMIN_TAB_PROPS,
        isTabReady,
    });
    const [mobileNavOpen, setMobileNavOpen] = useState(false);
    const closeMobileNav = useCallback(() => setMobileNavOpen(false), []);
    useMobileDrawerLock(mobileNavOpen, closeMobileNav);
    const [loggingOut, setLoggingOut] = useState(false);
    const page = usePage<{ auth?: { user?: AuthUser } }>();
    const currentUser = page.props.auth?.user;
    const rawName = currentUser?.name || 'Dr. R. Morales';
    const displayName = formatTitleCaseName(rawName);
    const displayRole = currentUser?.role || 'Super Admin';

    const handleLogout = () => {
        if (loggingOut) return;
        setLoggingOut(true);
        router.post('/logout', {}, { onFinish: () => setLoggingOut(false) });
    };

    const navGroups: Array<{
        label: string;
        items: Array<{
            id: NavTabId;
            label: ReactNode;
            nowrap?: boolean;
            icon: () => ReactNode;
        }>;
    }> = [
        {
            label: 'Core Operations',
            items: [
                {
                    id: 'dashboard',
                    label: 'Dashboard',
                    icon: FaChartPie,
                },
                {
                    id: 'inspections',
                    label: (
                        <>
                            Meat Inspection
                            <br />
                            Records
                        </>
                    ),
                    icon: FaClipboardCheck,
                },
                {
                    id: 'slaughter',
                    label: (
                        <>
                            Slaughterhouse
                            <br />
                            Records
                        </>
                    ),
                    icon: FaCow,
                },
            ],
        },
        {
            label: 'Personnel & Compliance',
            items: [
                {
                    id: 'forms',
                    label: (
                        <>
                            Required &amp; Pending
                            <br />
                            Forms
                        </>
                    ),
                    icon: FaFileSignature,
                },
                {
                    id: 'training',
                    label: (
                        <>
                            BASIC, RAT, ATT
                            <br />
                            Training
                        </>
                    ),
                    icon: FaGraduationCap,
                },
                {
                    id: 'employees',
                    label: 'Employees & Schedules',
                    nowrap: true,
                    icon: FaCalendarDays,
                },
            ],
        },
        {
            label: 'Administration & NLP',
            items: [
                {
                    id: 'sbert',
                    label: 'Upload & SBERT Search',
                    nowrap: true,
                    icon: FaMagnifyingGlass,
                },
                {
                    id: 'users',
                    label: 'Manage Users & Roles',
                    nowrap: true,
                    icon: FaUsersGear,
                },
                {
                    id: 'activity',
                    label: 'System Activity',
                    nowrap: true,
                    icon: FaClockRotateLeft,
                },
            ],
        },
    ];

    return (
        <>
            <Head title="Super Admin Dashboard · Digos City Slaughterhouse" />

            <div className="sa-shell">
                <div className="sa-layout">
                    <header className="sa-mobile-header">
                        <div className="sa-mobile-brand">
                            <strong>Digos City Slaughterhouse</strong>
                            <span>Super Admin Portal</span>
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

                    {/* OBSIDIAN BLACK + SAPPHIRE BLUE RADIAL GLOW SIDEBAR */}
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
                                <span>Super Admin Portal</span>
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
                            className="sa-sidebar-nav sa-sidebar-nav--fill"
                            aria-label="Super Admin Navigation"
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
                                                    selectTab(item.id);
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
                                    <span>{displayRole}</span>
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
                                label={SUPER_ADMIN_TAB_LABELS[activeTab]}
                            />
                        ) : (
                            <>
                                {activeTab === 'dashboard' && (
                                    <StdrModule
                                        stdrRecords={props.stdrRecords ?? []}
                                        users={props.users ?? []}
                                        onNavigate={selectTab}
                                    />
                                )}

                                {activeTab === 'inspections' && (
                                    <MeatInspectionsModule
                                        inspections={
                                            props.meatInspections ?? []
                                        }
                                    />
                                )}

                                {activeTab === 'slaughter' && (
                                    <SlaughterhouseModule
                                        speciesPrices={
                                            props.speciesPrices ?? []
                                        }
                                        batches={props.slaughterBatches ?? []}
                                    />
                                )}

                                {activeTab === 'forms' && (
                                    <RequiredFormsModule
                                        forms={props.requiredForms ?? []}
                                    />
                                )}

                                {activeTab === 'training' && (
                                    <TrainingModule
                                        evaluations={
                                            props.trainingEvaluations ?? []
                                        }
                                        traineeSheets={
                                            props.traineeSheets ?? []
                                        }
                                        traineeOptions={
                                            props.traineeOptions ?? []
                                        }
                                        recorderName={displayName}
                                    />
                                )}

                                {activeTab === 'employees' && (
                                    <EmployeesModule
                                        users={props.users ?? []}
                                    />
                                )}

                                {activeTab === 'sbert' && (
                                    <SbertDocumentsModule
                                        documents={props.documents ?? []}
                                    />
                                )}

                                {activeTab === 'users' && (
                                    <ManageUsersModule
                                        users={props.users ?? []}
                                        availableModules={
                                            props.availableModules
                                        }
                                        roleDefaults={props.roleDefaults}
                                    />
                                )}

                                {activeTab === 'activity' && (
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
