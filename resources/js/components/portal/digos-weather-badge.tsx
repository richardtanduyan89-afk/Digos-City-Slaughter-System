import { useEffect, useState } from 'react';

type WeatherAdvisory = {
    location: string;
    temperature_c: number | null;
    humidity_pct: number | null;
    advisory_level: string;
    advisory_message: string;
    source: string;
};

export function DigosWeatherBadge() {
    const [data, setData] = useState<WeatherAdvisory | null>(null);

    useEffect(() => {
        let active = true;
        fetch('/api/v1/weather', { headers: { Accept: 'application/json' } })
            .then((res) => (res.ok ? res.json() : null))
            .then((json) => {
                if (active && json?.data) {
                    setData(json.data as WeatherAdvisory);
                }
            })
            .catch(() => {
                // Non-blocking advisory; ignore network errors silently
            });

        return () => {
            active = false;
        };
    }, []);

    if (!data || data.temperature_c === null) return null;

    const tagClass =
        data.advisory_level === 'High Heat'
            ? 'red'
            : data.advisory_level === 'Caution'
              ? 'blue'
              : 'green';

    return (
        <span
            className={`sa-tag ${tagClass} sa-tabular`}
            title={data.advisory_message}
        >
            Digos City · {data.temperature_c.toFixed(1)}°C
            {data.humidity_pct !== null ? ` · ${data.humidity_pct}% RH` : ''} ·{' '}
            {data.advisory_level}
        </span>
    );
}
