<?php

namespace App\Support;

use App\Models\User;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class SlaughterhouseAccess
{
    public const ROLES = [
        'Super Admin',
        'Admin',
        'Employee',
        'Trainee',
    ];

    /**
     * All Spatie module permissions that Super Admin can grant to users.
     *
     * @return array<string, array{label: string, group: string, description: string}>
     */
    public static function modules(): array
    {
        return [
            'dashboard.access' => [
                'label' => 'Dashboard',
                'group' => 'Core Operations',
                'description' => 'STDR analytics, KPIs, and LGU/NMIS share reports',
            ],
            'inspections.access' => [
                'label' => 'Meat Inspection Records',
                'group' => 'Core Operations',
                'description' => 'Encode and view ante-mortem & post-mortem inspection records',
            ],
            'slaughter.access' => [
                'label' => 'Slaughterhouse Records',
                'group' => 'Core Operations',
                'description' => 'View Katay fees and encode daily slaughter batches',
            ],
            'forms.access' => [
                'label' => 'Required & Pending Forms',
                'group' => 'Personnel & Compliance',
                'description' => 'Submit and track required NMIS & sanitation forms',
            ],
            'forms.approve' => [
                'label' => 'Approve Forms (MI)',
                'group' => 'Personnel & Compliance',
                'description' => 'Approve or reject submitted compliance forms as Meat Inspector',
            ],
            'training.access' => [
                'label' => 'BASIC, RAT, ATT Training',
                'group' => 'Personnel & Compliance',
                'description' => 'View butchery training evaluations and attempt records',
            ],
            'employees.access' => [
                'label' => 'Employees & Schedules',
                'group' => 'Personnel & Compliance',
                'description' => 'View slaughterhouse stations and shift schedules',
            ],
            'sbert.access' => [
                'label' => 'Upload & SBERT Search',
                'group' => 'Administration & NLP',
                'description' => 'Upload compliance documents and run SBERT keyword search',
            ],
            'activity.access' => [
                'label' => 'System Activity',
                'group' => 'Administration & NLP',
                'description' => 'View personnel Time In / Time Out duty logs',
            ],
        ];
    }

    /**
     * @return list<string>
     */
    public static function permissionNames(): array
    {
        return array_keys(self::modules());
    }

    /**
     * Default module permissions when assigning a role.
     *
     * @return list<string>
     */
    public static function defaultPermissionsForRole(string $role): array
    {
        return match ($role) {
            'Super Admin' => self::permissionNames(),
            'Admin' => [
                'dashboard.access',
                'inspections.access',
                'slaughter.access',
                'forms.access',
                'forms.approve',
                'training.access',
                'employees.access',
                'sbert.access',
            ],
            'Employee' => [
                'slaughter.access',
                'forms.access',
                'employees.access',
                'sbert.access',
            ],
            'Trainee' => [
                'forms.access',
                'training.access',
                'employees.access',
            ],
            default => ['employees.access'],
        };
    }

    private static bool $seededThisRequest = false;

    /**
     * Ensure all Spatie roles & permissions exist in the database.
     */
    public static function ensureSeeded(): void
    {
        if (self::$seededThisRequest) {
            return;
        }

        $expectedPermissions = count(self::permissionNames()) + 1;
        if (Permission::count() >= $expectedPermissions && Role::count() >= count(self::ROLES)) {
            self::$seededThisRequest = true;

            return;
        }

        app(PermissionRegistrar::class)->forgetCachedPermissions();

        foreach (self::permissionNames() as $permName) {
            Permission::findOrCreate($permName, 'web');
        }

        Permission::findOrCreate('users.manage', 'web');

        foreach (self::ROLES as $roleName) {
            $role = Role::findOrCreate($roleName, 'web');
            if ($roleName === 'Super Admin') {
                $role->syncPermissions(array_merge(self::permissionNames(), ['users.manage']));
            }
        }

        self::$seededThisRequest = true;
    }

    /**
     * Sync a user's Spatie role and module permissions.
     *
     * @param  list<string>|null  $permissions
     */
    public static function syncUserAccess(User $user, string $roleName, ?array $permissions = null): void
    {
        self::ensureSeeded();

        $user->syncRoles([$roleName]);

        if ($roleName === 'Super Admin') {
            $user->syncPermissions(array_merge(self::permissionNames(), ['users.manage']));

            return;
        }

        $allowed = self::permissionNames();
        $targetPermissions = $permissions !== null
            ? array_values(array_intersect($permissions, $allowed))
            : self::defaultPermissionsForRole($roleName);

        $user->syncPermissions($targetPermissions);
    }
}
