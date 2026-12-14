import { router } from '@inertiajs/react';
import { useCallback, useEffect, useRef, useState } from 'react';

export function useMobileDrawerLock(open: boolean, onClose: () => void) {
    useEffect(() => {
        if (!open) return;

        const prevBodyOverflow = document.body.style.overflow;
        const prevHtmlOverflow = document.documentElement.style.overflow;
        document.body.style.overflow = 'hidden';
        document.documentElement.style.overflow = 'hidden';

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };

        const handleResize = () => {
            if (window.innerWidth > 900) {
                onClose();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('resize', handleResize);

        return () => {
            document.body.style.overflow = prevBodyOverflow;
            document.documentElement.style.overflow = prevHtmlOverflow;
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('resize', handleResize);
        };
    }, [open, onClose]);
}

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
    const prefetchedTabsRef = useRef<Set<TTab>>(new Set());

    const prefetchTab = useCallback(
        (nextTab: TTab) => {
            if (
                nextTab === activeTab ||
                isTabReady(nextTab) ||
                prefetchedTabsRef.current.has(nextTab)
            ) {
                return;
            }

            prefetchedTabsRef.current.add(nextTab);
            const url =
                nextTab === defaultTab
                    ? basePath
                    : `${basePath}?tab=${encodeURIComponent(nextTab)}`;

            router.prefetch(
                url,
                {
                    method: 'get',
                    only: tabProps[nextTab],
                    preserveState: true,
                    preserveScroll: true,
                },
                { cacheFor: '60s' },
            );
        },
        [activeTab, basePath, defaultTab, tabProps, isTabReady],
    );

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
        prefetchTab,
    };
}
