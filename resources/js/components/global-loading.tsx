import { router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

export function GlobalLoading() {
    const [visible, setVisible] = useState(false);
    const activeCount = useRef(0);
    const timerRef = useRef<number | null>(null);

    useEffect(() => {
        const stopStart = router.on('start', () => {
            activeCount.current += 1;
            if (timerRef.current === null) {
                timerRef.current = window.setTimeout(() => {
                    if (activeCount.current > 0) {
                        setVisible(true);
                    }
                    timerRef.current = null;
                }, 120);
            }
        });

        const stopFinish = router.on('finish', () => {
            activeCount.current = Math.max(0, activeCount.current - 1);
            if (activeCount.current === 0) {
                if (timerRef.current !== null) {
                    window.clearTimeout(timerRef.current);
                    timerRef.current = null;
                }
                setVisible(false);
            }
        });

        return () => {
            stopStart();
            stopFinish();
            if (timerRef.current !== null) {
                window.clearTimeout(timerRef.current);
            }
        };
    }, []);

    if (!visible) return null;

    return (
        <div
            className="sa-global-loader"
            role="status"
            aria-live="polite"
            aria-label="Loading"
        >
            <div className="sa-global-loader-card">
                <span className="sa-global-spinner" aria-hidden="true" />
                <span>Loading...</span>
            </div>
        </div>
    );
}
