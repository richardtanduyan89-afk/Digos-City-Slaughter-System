export type NavTabId =
    | 'dashboard'
    | 'inspections'
    | 'slaughter'
    | 'forms'
    | 'training'
    | 'employees'
    | 'sbert'
    | 'users'
    | 'activity';

export type StdrRecord = {
    id: number;
    period_label: string;
    period_year: number;
    period_month: number;
    species: 'HOG' | 'CATTLE' | 'CARABAO' | 'GOAT' | string;
    day: number;
    heads: number;
    dressed_weight_kg: number;
    am_rate: number | string;
    pm_rate: number | string;
    am_fee: number | string;
    pm_fee: number | string;
    total_fee: number | string;
};

export type SpeciesPrice = {
    id: number;
    species: 'Carabao' | 'Cow' | 'Pig' | 'Goat' | string;
    price_per_katay: number | string;
};

export type SlaughterBatch = {
    id: number;
    batch_code: string;
    species: string;
    head_count: number;
    weight_kg: number;
    slaughter_date: string;
    acknowledgement_status: 'For Review' | 'Noted' | string;
};

export type MeatInspection = {
    id: number;
    record_code: string;
    record_type: string;
    purpose_title: string;
    details: string;
    encoded_by: string;
    acknowledgement_status: 'For Review' | 'Noted' | string;
};

export type RequiredForm = {
    id: number;
    form_code: string;
    title: string;
    file_path?: string | null;
    employee_name: string;
    due_date: string;
    status: 'Submitted' | 'Pending' | 'Overdue' | 'Missing' | string;
    approval_status: 'Approved' | 'Not Approved' | 'Pending' | string;
    approved_by?: string | null;
    approved_at?: string | null;
    remarks?: string | null;
};

export type TrainingEvaluation = {
    id: number;
    trainee_name: string;
    training_role: 'BASIC' | 'RAT' | 'ATT';
    is_active_role: boolean;
    tissue_test: string;
    physical_fitness: string | null;
    kill_floor: string | null;
    grade: string | null;
    enhancement: string | null;
    ielts_grade: string | null;
    ielts_tracker: string | null;
    ppt: string | null;
    evaluation: string | null;
    improvement: string | null;
    violation: string | null;
    status: string | null;
    eval_count: number;
    last_evaluated: string | null;
};

export type DocumentItem = {
    id: number;
    code: string;
    module: string;
    title: string;
    entity: string;
    content: string;
    status: string;
    file_path: string | null;
};

export type ModulePermissionKey =
    | 'dashboard.access'
    | 'inspections.access'
    | 'slaughter.access'
    | 'forms.access'
    | 'training.access'
    | 'employees.access'
    | 'sbert.access'
    | 'activity.access'
    | string;

export type ModuleDefinition = {
    label: string;
    group: string;
    description: string;
};

export type ManagedUser = {
    id: number;
    name: string;
    email: string;
    role: 'Super Admin' | 'Admin' | 'Employee' | 'Trainee' | string;
    department: string;
    approval_status: 'Approved' | 'Not Approved' | string;
    station: string | null;
    work_schedule: string | null;
    duty_status: string;
    spatie_roles?: string[];
    permissions?: string[];
};

export type ActivityLogItem = {
    id: number;
    user_name: string;
    user_email: string;
    role: string;
    module: string;
    activity: string;
    log_date: string;
    time_in: string;
    time_out: string;
    status: string;
};

export type TraineeTimeDates = {
    baseline: string;
    attempt_1: string;
    attempt_2: string;
    attempt_3: string;
    remarks: string;
};

export type TraineeTimeStage = {
    key: string;
    label: string;
    baseline: string;
    attempt_1: string;
    attempt_2: string;
    attempt_3: string;
    remarks: string;
};

export type TraineeViolationItem = {
    violation: string;
    date: string;
    issued_by: string;
};

export type TraineeViolations = {
    first: TraineeViolationItem;
    second: TraineeViolationItem;
    third: TraineeViolationItem;
};

export type TraineeSheet = {
    id: number;
    user_id: number | null;
    trainee_name: string;
    time_dates: TraineeTimeDates;
    time_stages: TraineeTimeStage[];
    violations: TraineeViolations;
    recorded_by: string | null;
    updated_at?: string;
};

export type SuperAdminPageProps = {
    initialTab?: string;
    stdrRecords?: StdrRecord[];
    speciesPrices?: SpeciesPrice[];
    slaughterBatches?: SlaughterBatch[];
    meatInspections?: MeatInspection[];
    requiredForms?: RequiredForm[];
    trainingEvaluations?: TrainingEvaluation[];
    traineeSheets?: TraineeSheet[];
    traineeOptions?: string[];
    documents?: DocumentItem[];
    users?: ManagedUser[];
    activityLogs?: ActivityLogItem[];
    availableModules: Record<string, ModuleDefinition>;
    roleDefaults: Record<string, string[]>;
};

export type UserPortalPageProps = {
    initialTab?: string;
    grantedPermissions: string[];
    availableModules: Record<string, ModuleDefinition>;
    stdrRecords?: StdrRecord[];
    speciesPrices?: SpeciesPrice[];
    slaughterBatches?: SlaughterBatch[];
    meatInspections?: MeatInspection[];
    requiredForms?: RequiredForm[];
    trainingEvaluations?: TrainingEvaluation[];
    documents?: DocumentItem[];
    users?: ManagedUser[];
    activityLogs?: ActivityLogItem[];
};

export type EmployeeProfile = {
    id: number;
    employee_code: string;
    name: string;
    email: string;
    role: string;
    department: string;
    station: string;
    work_schedule: string;
    duty_status: string;
};

export type EmployeePortalPageProps = UserPortalPageProps & {
    employeeProfile: EmployeeProfile;
    myActivityLogs?: ActivityLogItem[];
    dashboardForms?: RequiredForm[];
    dashboardBatches?: SlaughterBatch[];
};

export type AdminPortalPageProps = UserPortalPageProps & {
    adminProfile: EmployeeProfile;
    myActivityLogs?: ActivityLogItem[];
    dashboardForms?: RequiredForm[];
    dashboardInspections?: MeatInspection[];
    dashboardBatches?: SlaughterBatch[];
    traineeSheets?: TraineeSheet[];
    traineeOptions?: string[];
};

export type TraineePortalPageProps = UserPortalPageProps & {
    traineeProfile: EmployeeProfile;
    myTrainingRecords?: TrainingEvaluation[];
    myTraineeSheet?: TraineeSheet | null;
    myForms?: RequiredForm[];
    myActivityLogs?: ActivityLogItem[];
};
