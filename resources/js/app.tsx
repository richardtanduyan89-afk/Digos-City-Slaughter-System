import { createInertiaApp } from '@inertiajs/react';
import { GlobalLoading } from '@/components/global-loading';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';
import AppLayout from '@/layouts/app-layout';
import AuthLayout from '@/layouts/auth-layout';
import SettingsLayout from '@/layouts/settings/layout';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

void createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    layout: (name) => {
        switch (true) {
            case name === 'welcome':
            case name === 'auth/login':
            case name === 'dashboard':
            case name === 'user-portal':
            case name === 'employee-portal':
            case name === 'admin-portal':
            case name === 'trainee-portal':
                return null;
            case name.startsWith('auth/'):
                return AuthLayout;
            case name.startsWith('settings/'):
                return [AppLayout, SettingsLayout];
            default:
                return AppLayout;
        }
    },
    strictMode: true,
    withApp(app) {
        return (
            <TooltipProvider delayDuration={0}>
                {app}
                <GlobalLoading />
                <Toaster />
            </TooltipProvider>
        );
    },
    progress: {
        color: '#0b4399',
    },
});

// This will set light / dark mode on load...
initializeTheme();
