import { router } from '@inertiajs/react';
import { useCallback, useState } from 'react';

export function useLazyTab<TTab extends string>({
    basePath,
    defaultTab,
    initialTab,
    tabProps,
    isTabReady,
}: {
    basePath: string;
    defaultTab: TTab;
    initialTab?: string;
    tabProps: Record<TTab, string[]>;
    isTabReady: (tab: TTab) => boolean;
}) {
    const startingTab = (
        initialTab && initialTab in tabProps ? initialTab : defaultTab
    ) as TTab;
    const [activeTab, setActiveTab] = useState<TTab>(startingTab);
    const [loadingTab, setLoadingTab] = useState<TTab | null>(null);

    const selectTab = useCallback(
        (nextTab: TTab) => {
            setActiveTab(nextTab);

            if (isTabReady(nextTab)) {
                const targetUrl =
                    nextTab === defaultTab
                        ? basePath
                        : `${basePath}?tab=${encodeURIComponent(nextTab)}`;
                if (
                    window.location.pathname + window.location.search !==
                    targetUrl
                ) {
                    window.history.replaceState(
                        window.history.state,
                        '',
                        targetUrl,
                    );
                }
                return;
            }

            const onlyProps = tabProps[nextTab];
            setLoadingTab(nextTab);

            router.get(
                basePath,
                nextTab === defaultTab ? {} : { tab: nextTab },
                {
                    only: onlyProps,
                    preserveState: true,
                    preserveScroll: true,
                    replace: true,
                    onFinish: () => {
                        setLoadingTab((current) =>
                            current === nextTab ? null : current,
                        );
                    },
                },
            );
        },
        [basePath, defaultTab, tabProps, isTabReady],
    );

    return {
        activeTab,
        loadingTab,
        selectTab,
    };
}
