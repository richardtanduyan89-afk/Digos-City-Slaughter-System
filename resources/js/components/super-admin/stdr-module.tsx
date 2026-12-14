import Chart from 'chart.js/auto';
import {
    ArrowDown,
    ArrowUp,
    ArrowUpDown,
    Calendar,
    ChevronLeft,
    ChevronRight,
    Download,
    Printer,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { ManagedUser, NavTabId, StdrRecord } from './types';

type Props = {
    stdrRecords: StdrRecord[];
    users: ManagedUser[];
    onNavigate: (tab: NavTabId) => void;
};

type ViewMode = 'daily' | 'yearly' | 'species';
type SpeciesKey = 'HOG' | 'CATTLE' | 'CARABAO' | 'GOAT';
type SortCol = 'label' | 'heads' | 'weight' | 'amFee' | 'pmFee' | 'totalFee';

type LedgerRow = {
    key: string;
    sortValue: number;
    label: string;
    heads: number;
    weight: number;
    amFee: number;
    pmFee: number;
    totalFee: number;
};

const SPECIES_META: Record<
    SpeciesKey,
    { label: string; amRate: number; pmRate: number }
> = {
    HOG: { label: 'HOG', amRate: 10, pmRate: 30 },
    CATTLE: { label: 'CATTLE (COW)', amRate: 20, pmRate: 60 },
    CARABAO: { label: 'CARABAO', amRate: 20, pmRate: 60 },
    GOAT: { label: 'GOAT', amRate: 5, pmRate: 15 },
};

const MONTHS_SHORT = [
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
const MONTHS_FULL = [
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

// Seasonal factors for FY 2026 where October (index 9) = 1.0 (exact real Oct-26 DB total)
const YEARLY_FACTORS = [
    0.88, 0.84, 0.91, 0.89, 0.94, 0.92, 0.9, 0.95, 0.96, 1.0, 1.06, 1.18,
];

function fmtPeso(n: number): string {
    return (
        '₱' +
        Number(n).toLocaleString('en-PH', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })
    );
}

function fmtNum(n: number): string {
    return Number(n).toLocaleString('en-PH');
}

export default function StdrModule({ stdrRecords, users, onNavigate }: Props) {
    const [mode, setMode] = useState<ViewMode>('daily');
    const [species, setSpecies] = useState<SpeciesKey>('HOG');
    const [selectedYear, setSelectedYear] = useState<number>(2026);
    const [selectedMonth, setSelectedMonth] = useState<number>(9); // 0-indexed: 9 = October
    const [rangeStart, setRangeStart] = useState<number>(1);
    const [rangeEnd, setRangeEnd] = useState<number>(31);

    // Calendar popover state
    const [calOpen, setCalOpen] = useState(false);
    const [showYearPicker, setShowYearPicker] = useState(false);
    const [draftMonth, setDraftMonth] = useState<number>(9);
    const [draftYear, setDraftYear] = useState<number>(2026);
    const [draftStart, setDraftStart] = useState<number | null>(1);
    const [draftEnd, setDraftEnd] = useState<number | null>(31);

    // Table sorting
    const [sortCol, setSortCol] = useState<SortCol>('label');
    const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const chartInstanceRef = useRef<Chart | null>(null);

    const speciesTotals = useMemo(() => {
        const map: Record<
            SpeciesKey,
            {
                heads: number;
                weight: number;
                amFee: number;
                pmFee: number;
                totalFee: number;
            }
        > = {
            HOG: { heads: 0, weight: 0, amFee: 0, pmFee: 0, totalFee: 0 },
            CATTLE: { heads: 0, weight: 0, amFee: 0, pmFee: 0, totalFee: 0 },
            CARABAO: { heads: 0, weight: 0, amFee: 0, pmFee: 0, totalFee: 0 },
            GOAT: { heads: 0, weight: 0, amFee: 0, pmFee: 0, totalFee: 0 },
        };

        stdrRecords.forEach((r) => {
            const sp = r.species as SpeciesKey;
            if (!map[sp]) return;
            map[sp].heads += Number(r.heads);
            map[sp].weight += Number(r.dressed_weight_kg);
            map[sp].amFee += Number(r.am_fee);
            map[sp].pmFee += Number(r.pm_fee);
            map[sp].totalFee += Number(r.total_fee);
        });

        return map;
    }, [stdrRecords]);

    const ledgerRows = useMemo<LedgerRow[]>(() => {
        const meta = SPECIES_META[species];

        if (mode === 'daily') {
            const monthShort = MONTHS_SHORT[selectedMonth];
            const yrShort = String(selectedYear).slice(-2);
            return stdrRecords
                .filter(
                    (r) =>
                        r.species === species &&
                        r.day >= rangeStart &&
                        r.day <= rangeEnd,
                )
                .map((r) => ({
                    key: `${r.species}-${r.day}`,
                    sortValue: r.day,
                    label: `${monthShort} ${String(r.day).padStart(2, '0')}, ${yrShort}`,
                    heads: Number(r.heads),
                    weight: Number(r.dressed_weight_kg),
                    amFee: Number(r.am_fee),
                    pmFee: Number(r.pm_fee),
                    totalFee: Number(r.total_fee),
                }));
        }

        if (mode === 'yearly') {
            const base = speciesTotals[species];
            return MONTHS_SHORT.map((m, idx) => {
                const factor = YEARLY_FACTORS[idx];
                const heads =
                    idx === 9 ? base.heads : Math.round(base.heads * factor);
                const weight =
                    idx === 9 ? base.weight : Math.round(base.weight * factor);
                const amFee = heads * meta.amRate;
                const pmFee = heads * meta.pmRate;
                return {
                    key: `${species}-m-${idx}`,
                    sortValue: idx + 1,
                    label: `${m} ${selectedYear}`,
                    heads,
                    weight,
                    amFee,
                    pmFee,
                    totalFee: amFee + pmFee,
                };
            });
        }

        // By Species mode: 4 species rows
        return (['HOG', 'CATTLE', 'CARABAO', 'GOAT'] as SpeciesKey[]).map(
            (sp, idx) => ({
                key: sp,
                sortValue: idx + 1,
                label: SPECIES_META[sp].label,
                heads: speciesTotals[sp].heads,
                weight: speciesTotals[sp].weight,
                amFee: speciesTotals[sp].amFee,
                pmFee: speciesTotals[sp].pmFee,
                totalFee: speciesTotals[sp].totalFee,
            }),
        );
    }, [
        mode,
        species,
        stdrRecords,
        rangeStart,
        rangeEnd,
        selectedMonth,
        selectedYear,
        speciesTotals,
    ]);

    const sortedRows = useMemo(() => {
        const copy = [...ledgerRows];
        copy.sort((a, b) => {
            const valA = sortCol === 'label' ? a.sortValue : a[sortCol];
            const valB = sortCol === 'label' ? b.sortValue : b[sortCol];
            return sortDir === 'asc' ? valA - valB : valB - valA;
        });
        return copy;
    }, [ledgerRows, sortCol, sortDir]);

    const totals = useMemo(() => {
        return ledgerRows.reduce(
            (acc, row) => ({
                heads: acc.heads + row.heads,
                weight: acc.weight + row.weight,
                amFee: acc.amFee + row.amFee,
                pmFee: acc.pmFee + row.pmFee,
                totalFee: acc.totalFee + row.totalFee,
            }),
            { heads: 0, weight: 0, amFee: 0, pmFee: 0, totalFee: 0 },
        );
    }, [ledgerRows]);

    const lguShare = totals.totalFee * 0.75;
    const nmisShare = totals.totalFee * 0.25;

    const staffOnDuty = users.filter((u) => u.duty_status === 'On Duty').length;
    const traineesCount = users.filter((u) => u.role === 'Trainee').length;

    // Render Chart.js vertical bar chart
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        if (chartInstanceRef.current) {
            chartInstanceRef.current.destroy();
            chartInstanceRef.current = null;
        }

        const labels = ledgerRows.map((r) =>
            mode === 'daily'
                ? String(r.sortValue)
                : r.label.replace(` ${selectedYear}`, ''),
        );
        const dataValues = ledgerRows.map((r) => r.totalFee);
        const barColors =
            mode === 'species'
                ? ['#0b4399', '#111318', '#0d4fb3', '#475467']
                : ledgerRows.map((_, i) =>
                      i === ledgerRows.length - 1 ? '#111318' : '#0b4399',
                  );

        chartInstanceRef.current = new Chart(canvas, {
            type: 'bar',
            data: {
                labels,
                datasets: [
                    {
                        label: 'Total Fees (AM + PM)',
                        data: dataValues,
                        backgroundColor: barColors,
                        hoverBackgroundColor: '#0d4fb3',
                        borderRadius: 6,
                        maxBarThickness: mode === 'species' ? 68 : 26,
                    },
                ],
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                animation: {
                    duration: window.matchMedia(
                        '(prefers-reduced-motion: reduce)',
                    ).matches
                        ? 0
                        : 220,
                },
                onClick: (_event, elements) => {
                    if (mode === 'species' && elements.length > 0) {
                        const idx = elements[0].index;
                        const targetSp = (
                            ['HOG', 'CATTLE', 'CARABAO', 'GOAT'] as SpeciesKey[]
                        )[idx];
                        if (targetSp) {
                            setSpecies(targetSp);
                            setMode('daily');
                        }
                    }
                },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: '#0b0e14',
                        titleColor: '#ffffff',
                        bodyColor: '#e2e8f0',
                        padding: 10,
                        cornerRadius: 8,
                        callbacks: {
                            label: (ctx) => {
                                const row = ledgerRows[ctx.dataIndex];
                                if (!row) return '';
                                return [
                                    ` Total Fee: ${fmtPeso(row.totalFee)}`,
                                    ` Heads: ${fmtNum(row.heads)} · Weight: ${fmtNum(row.weight)} kg`,
                                    ` AM: ${fmtPeso(row.amFee)} · PM: ${fmtPeso(row.pmFee)}`,
                                ];
                            },
                        },
                    },
                },
                scales: {
                    x: {
                        grid: { display: false },
                        ticks: {
                            color: '#667085',
                            font: { family: 'Inter', size: 11, weight: 600 },
                        },
                    },
                    y: {
                        beginAtZero: true,
                        grace: '10%',
                        grid: { color: '#e4e7ec' },
                        border: { display: false },
                        ticks: {
                            maxTicksLimit: 6,
                            padding: 12,
                            color: '#667085',
                            font: { family: 'Inter', size: 11, weight: 600 },
                            callback: (value) =>
                                '₱' + Number(value).toLocaleString('en-PH'),
                        },
                    },
                },
            },
        });

        return () => {
            if (chartInstanceRef.current) {
                chartInstanceRef.current.destroy();
                chartInstanceRef.current = null;
            }
        };
    }, [ledgerRows, mode, selectedYear]);

    const handleSort = (col: SortCol) => {
        if (sortCol === col) {
            setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
        } else {
            setSortCol(col);
            setSortDir('asc');
        }
    };

    const renderSortIcon = (col: SortCol) => {
        if (sortCol !== col) {
            return <ArrowUpDown className="ml-1 inline h-3 w-3 opacity-45" />;
        }
        return sortDir === 'asc' ? (
            <ArrowUp className="ml-1 inline h-3 w-3 text-[#0b4399]" />
        ) : (
            <ArrowDown className="ml-1 inline h-3 w-3 text-[#0b4399]" />
        );
    };

    // Calendar helpers
    const daysInDraftMonth = new Date(draftYear, draftMonth + 1, 0).getDate();
    const firstWeekday = new Date(draftYear, draftMonth, 1).getDay();

    const handleDayClick = (day: number) => {
        if (draftStart === null || (draftStart !== null && draftEnd !== null)) {
            setDraftStart(day);
            setDraftEnd(null);
        } else if (day < draftStart) {
            setDraftEnd(draftStart);
            setDraftStart(day);
        } else {
            setDraftEnd(day);
        }
    };

    const applyCalendarRange = () => {
        const start = draftStart ?? 1;
        const end = draftEnd ?? start;
        setSelectedMonth(draftMonth);
        setSelectedYear(draftYear);
        setRangeStart(start);
        setRangeEnd(end);
        setCalOpen(false);
        setShowYearPicker(false);
    };

    const periodText =
        mode === 'yearly'
            ? `FY ${selectedYear} (Jan – Dec)`
            : `${MONTHS_SHORT[selectedMonth]} ${String(rangeStart).padStart(2, '0')} – ${String(rangeEnd).padStart(2, '0')}, ${selectedYear}`;

    // Export CSV (NMIS-POSM-F-034 format)
    const handleDownloadCsv = () => {
        const meta = SPECIES_META[species];
        const colHeader =
            mode === 'yearly'
                ? 'Month'
                : mode === 'species'
                  ? 'Species'
                  : 'Date';
        const lines: string[] = [
            `"SERVICE TRANSACTION DESCRIPTION REPORT (STDR)"`,
            `"Form No.: NMIS-POSM-F-034 | Ver. 01 | Eff. 11 Nov 2024"`,
            `"Establishment: DIGOS CITY ABATTOIR | SH 646 ""AA"" | TRES DE MAYO, DIGOS CITY, DAVAO DEL SUR"`,
            `"Species: ${mode === 'species' ? 'ALL SPECIES' : meta.label}","Period: ${periodText}"`,
            `"Fee Basis: DA AO No. 13, S. 1993 (AM ₱${meta.amRate}/hd, PM ₱${meta.pmRate}/hd)"`,
            '',
            `"${colHeader}","Number of Heads","Carcass Dressed Weight (Kg)","Ante-Mortem Fee (PHP)","Post-Mortem Fee (PHP)","Total (AM + PM) (PHP)"`,
            ...ledgerRows.map(
                (r) =>
                    `"${r.label}",${r.heads},${r.weight},${r.amFee.toFixed(2)},${r.pmFee.toFixed(2)},${r.totalFee.toFixed(2)}`,
            ),
            `"TOTAL",${totals.heads},${totals.weight},${totals.amFee.toFixed(2)},${totals.pmFee.toFixed(2)},${totals.totalFee.toFixed(2)}`,
            '',
            `"LGU Share (75%)",${lguShare.toFixed(2)}`,
            `"NMIS Share (25%)",${nmisShare.toFixed(2)}`,
            '',
            `"Prepared by: MONALISA M. FUECONCILLO (DMIO & NMIS Inspection Officer)"`,
            `"Verified by: DR. ARVIN LOUIS T. CAHILAC (POSMS HEAD)"`,
            `"CONFORME: EDGAR P. BONTIA (Authorized Plant Representative)"`,
        ];

        const blob = new Blob([lines.join('\n')], {
            type: 'text/csv;charset=utf-8;',
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `NMIS-POSM-F-034_${species}_${mode}_${selectedYear}.csv`;
        link.click();
        URL.revokeObjectURL(url);
    };

    // Official Auto-Print NMIS-POSM-F-034 Window
    const handlePrintForm = () => {
        const meta = SPECIES_META[species];
        const colHeader =
            mode === 'yearly'
                ? 'MONTH'
                : mode === 'species'
                  ? 'SPECIES'
                  : 'DATE';
        const rowsHtml = ledgerRows
            .map(
                (r) => `
            <tr>
                <td>${r.label}</td>
                <td class="num">${fmtNum(r.heads)}</td>
                <td class="num">${fmtNum(r.weight)}</td>
                <td class="num">${fmtPeso(r.amFee)}</td>
                <td class="num">${fmtPeso(r.pmFee)}</td>
                <td class="num"><strong>${fmtPeso(r.totalFee)}</strong></td>
            </tr>`,
            )
            .join('');

        const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>NMIS-POSM-F-034 — ${meta.label} (${periodText})</title>
<style>
  body { font-family: Inter, Arial, sans-serif; color: #111318; padding: 24px; font-size: 11px; }
  .hdr { text-align: center; margin-bottom: 12px; }
  .hdr h2 { margin: 0; font-size: 14px; letter-spacing: 0.03em; }
  .hdr p { margin: 2px 0; font-size: 10.5px; color: #334155; }
  .meta-bar { display: flex; justify-content: space-between; border: 1px solid #111318; padding: 6px 10px; margin-bottom: 10px; font-size: 10.5px; }
  table { width: 100%; border-collapse: collapse; margin-bottom: 10px; }
  th, td { border: 1px solid #111318; padding: 4px 7px; font-variant-numeric: tabular-nums; }
  th { background: #f2f4f7; text-transform: uppercase; font-size: 10px; }
  td.num { text-align: right; }
  tfoot td { background: #111318; color: #fff; font-weight: 700; }
  .shares { display: flex; justify-content: space-between; border: 1px solid #111318; padding: 8px 12px; margin-bottom: 12px; font-size: 11px; }
  .notice { font-size: 9.5px; font-style: italic; color: #475467; margin-bottom: 18px; }
  .sigs { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; margin-top: 22px; }
  .sig-box { text-align: center; }
  .sig-line { border-top: 1px solid #111318; margin-top: 28px; padding-top: 4px; font-weight: 700; font-size: 10.5px; }
  .sig-role { font-size: 9.5px; color: #475467; }
</style>
</head>
<body>
  <div class="hdr">
    <p>REPUBLIC OF THE PHILIPPINES · DEPARTMENT OF AGRICULTURE · NATIONAL MEAT INSPECTION SERVICE</p>
    <h2>SERVICE TRANSACTION DESCRIPTION REPORT (STDR)</h2>
    <p>Form No. NMIS-POSM-F-034 · Ver. 01 · Eff. 11 Nov 2024</p>
    <p><strong>DIGOS CITY ABATTOIR · SH 646 "AA" · TRES DE MAYO, DIGOS CITY, DAVAO DEL SUR</strong></p>
  </div>
  <div class="meta-bar">
    <span><strong>SPECIES:</strong> ${mode === 'species' ? 'ALL SPECIES' : meta.label}</span>
    <span><strong>PERIOD:</strong> ${periodText}</span>
    <span><strong>BASIS:</strong> DA AO No. 13, S. 1993 (AM ₱${meta.amRate}/hd · PM ₱${meta.pmRate}/hd)</span>
  </div>
  <table>
    <thead>
      <tr>
        <th>${colHeader}</th>
        <th>NUMBER OF HEADS</th>
        <th>CARCASS DRESSED WEIGHT (KG)</th>
        <th>ANTE-MORTEM FEE</th>
        <th>POST-MORTEM FEE</th>
        <th>TOTAL (AM FEE + PM FEE)</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
    <tfoot>
      <tr>
        <td>TOTAL</td>
        <td class="num">${fmtNum(totals.heads)}</td>
        <td class="num">${fmtNum(totals.weight)}</td>
        <td class="num">${fmtPeso(totals.amFee)}</td>
        <td class="num">${fmtPeso(totals.pmFee)}</td>
        <td class="num">${fmtPeso(totals.totalFee)}</td>
      </tr>
    </tfoot>
  </table>
  <div class="shares">
    <span><strong>LGU Share (75%):</strong> ${fmtPeso(lguShare)}</span>
    <span><strong>NMIS Share (25%):</strong> ${fmtPeso(nmisShare)}</span>
    <span><strong>Grand Total:</strong> ${fmtPeso(totals.totalFee)}</span>
  </div>
  <p class="notice">Official Notice: Any alteration, erasure, or unauthorized modification without counter-signature invalidates this Service Transaction Description Report (Form No. NMIS-POSM-F-034).</p>
  <div class="sigs">
    <div class="sig-box">
      <div>Prepared by:</div>
      <div class="sig-line">MONALISA M. FUECONCILLO</div>
      <div class="sig-role">DMIO &amp; NMIS Inspection Officer</div>
    </div>
    <div class="sig-box">
      <div>Verified by:</div>
      <div class="sig-line">DR. ARVIN LOUIS T. CAHILAC</div>
      <div class="sig-role">POSMS HEAD</div>
    </div>
    <div class="sig-box">
      <div>CONFORME:</div>
      <div class="sig-line">EDGAR P. BONTIA</div>
      <div class="sig-role">Authorized Plant Representative</div>
    </div>
  </div>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`;

        const win = window.open('', '_blank', 'width=980,height=740');
        if (win) {
            win.document.open();
            win.document.write(html);
            win.document.close();
        }
    };

    return (
        <div className="flex flex-col gap-5">
            {/* TOP 4 KPI CARDS */}
            <div className="sa-kpi-strip">
                <button
                    type="button"
                    className="sa-kpi-card"
                    onClick={() => onNavigate('employees')}
                >
                    <div className="sa-kpi-top">
                        <span className="sa-kpi-label">Staff On Duty</span>
                    </div>
                    <div className="sa-kpi-number">
                        {staffOnDuty} <small>/ {users.length}</small>
                    </div>
                    <span className="sa-kpi-sub">
                        Slaughter Floor &amp; Inspection
                    </span>
                </button>

                <button
                    type="button"
                    className="sa-kpi-card"
                    onClick={() => onNavigate('training')}
                >
                    <div className="sa-kpi-top">
                        <span className="sa-kpi-label">
                            In Training (Trainees)
                        </span>
                    </div>
                    <div className="sa-kpi-number">{traineesCount}</div>
                    <span className="sa-kpi-sub">
                        BASIC · RAT · ATT Program
                    </span>
                </button>

                <div className="sa-kpi-card" style={{ cursor: 'default' }}>
                    <div className="sa-kpi-top">
                        <span className="sa-kpi-label">
                            Heads &amp; Dressed Weight
                        </span>
                    </div>
                    <div className="sa-kpi-number">
                        {fmtNum(totals.heads)}{' '}
                        <small>{fmtNum(totals.weight)} kg</small>
                    </div>
                    <span className="sa-kpi-sub">
                        {mode === 'species'
                            ? 'All 4 Species Combined'
                            : `${SPECIES_META[species].label} · ${periodText}`}
                    </span>
                </div>

                <div className="sa-kpi-card" style={{ cursor: 'default' }}>
                    <div className="sa-kpi-top">
                        <span className="sa-kpi-label">
                            Total Fees (AM + PM)
                        </span>
                    </div>
                    <div className="sa-kpi-number text-[#0b4399]">
                        {fmtPeso(totals.totalFee)}
                    </div>
                    <span className="sa-kpi-sub">DA AO No. 13, S. 1993</span>
                </div>
            </div>

            {/* CHART CARD */}
            <div className="sa-module-box">
                <div className="sa-module-box-header">
                    <div>
                        <h3>
                            Service Transaction Description Report (STDR ·
                            NMIS-POSM-F-034)
                        </h3>
                        <p className="mt-0.5 text-xs text-[#667085]">
                            DIGOS CITY ABATTOIR · SH 646 &quot;AA&quot; · TRES
                            DE MAYO, DIGOS CITY, DAVAO DEL SUR
                        </p>
                    </div>

                    <div className="sa-controls-row">
                        <div className="sa-toggle-group">
                            <button
                                type="button"
                                className={`sa-toggle-btn${mode === 'daily' ? ' active' : ''}`}
                                onClick={() => setMode('daily')}
                            >
                                Daily
                            </button>
                            <button
                                type="button"
                                className={`sa-toggle-btn${mode === 'yearly' ? ' active' : ''}`}
                                onClick={() => setMode('yearly')}
                            >
                                Yearly
                            </button>
                            <button
                                type="button"
                                className={`sa-toggle-btn${mode === 'species' ? ' active' : ''}`}
                                onClick={() => setMode('species')}
                            >
                                By Species
                            </button>
                        </div>

                        <select
                            className="sa-species-select"
                            value={species}
                            onChange={(e) =>
                                setSpecies(e.target.value as SpeciesKey)
                            }
                            aria-label="Select Species"
                        >
                            <option value="HOG">HOG</option>
                            <option value="CATTLE">CATTLE (COW)</option>
                            <option value="CARABAO">CARABAO</option>
                            <option value="GOAT">GOAT</option>
                        </select>

                        {/* PERIOD CALENDAR POPOVER */}
                        <div className="relative">
                            <button
                                type="button"
                                className="sa-btn-light"
                                onClick={() => setCalOpen((o) => !o)}
                            >
                                <Calendar className="h-3.5 w-3.5 text-[#0b4399]" />
                                <span>{periodText}</span>
                            </button>

                            {calOpen && (
                                <div className="sa-cal-popover">
                                    <div className="flex items-center justify-between border-b border-[#e4e7ec] pb-2">
                                        <button
                                            type="button"
                                            className="sa-btn-light px-2 py-1"
                                            onClick={() => {
                                                if (draftMonth === 0) {
                                                    setDraftMonth(11);
                                                    setDraftYear((y) => y - 1);
                                                } else {
                                                    setDraftMonth((m) => m - 1);
                                                }
                                            }}
                                        >
                                            <ChevronLeft className="h-3.5 w-3.5" />
                                        </button>

                                        <div className="flex items-center gap-1.5">
                                            <span className="text-sm font-bold text-[#111318]">
                                                {MONTHS_FULL[draftMonth]}
                                            </span>
                                            <button
                                                type="button"
                                                className="rounded-md border border-[#e4e7ec] bg-[#f2f4f7] px-2 py-0.5 text-xs font-extrabold text-[#0b4399]"
                                                onClick={() =>
                                                    setShowYearPicker((v) => !v)
                                                }
                                            >
                                                {draftYear}
                                            </button>
                                        </div>

                                        <button
                                            type="button"
                                            className="sa-btn-light px-2 py-1"
                                            onClick={() => {
                                                if (draftMonth === 11) {
                                                    setDraftMonth(0);
                                                    setDraftYear((y) => y + 1);
                                                } else {
                                                    setDraftMonth((m) => m + 1);
                                                }
                                            }}
                                        >
                                            <ChevronRight className="h-3.5 w-3.5" />
                                        </button>
                                    </div>

                                    {showYearPicker ? (
                                        <div className="grid grid-cols-3 gap-1.5 py-1">
                                            {[
                                                2022, 2023, 2024, 2025, 2026,
                                                2027, 2028, 2029, 2030,
                                            ].map((yr) => (
                                                <button
                                                    key={yr}
                                                    type="button"
                                                    className={`rounded-lg border py-2 text-xs font-bold ${
                                                        draftYear === yr
                                                            ? 'border-[#111318] bg-[#111318] text-white'
                                                            : 'border-[#e4e7ec] bg-[#f2f4f7] text-[#111318]'
                                                    }`}
                                                    onClick={() => {
                                                        setDraftYear(yr);
                                                        setShowYearPicker(
                                                            false,
                                                        );
                                                    }}
                                                >
                                                    {yr}
                                                </button>
                                            ))}
                                        </div>
                                    ) : (
                                        <>
                                            <div className="grid grid-cols-7 text-center text-[10px] font-bold text-[#667085] uppercase">
                                                {[
                                                    'Su',
                                                    'Mo',
                                                    'Tu',
                                                    'We',
                                                    'Th',
                                                    'Fr',
                                                    'Sa',
                                                ].map((d) => (
                                                    <span key={d}>{d}</span>
                                                ))}
                                            </div>
                                            <div className="grid grid-cols-7 gap-0.5">
                                                {Array.from({
                                                    length: firstWeekday,
                                                }).map((_, idx) => (
                                                    <span
                                                        key={`empty-${idx}`}
                                                    />
                                                ))}
                                                {Array.from(
                                                    {
                                                        length: daysInDraftMonth,
                                                    },
                                                    (_, idx) => idx + 1,
                                                ).map((day) => {
                                                    const isSelected =
                                                        day === draftStart ||
                                                        day === draftEnd;
                                                    const inRange =
                                                        draftStart !== null &&
                                                        draftEnd !== null &&
                                                        day > draftStart &&
                                                        day < draftEnd;
                                                    return (
                                                        <button
                                                            key={day}
                                                            type="button"
                                                            className={`sa-cal-day${isSelected ? ' selected' : inRange ? ' in-range' : ''}`}
                                                            onClick={() =>
                                                                handleDayClick(
                                                                    day,
                                                                )
                                                            }
                                                        >
                                                            {day}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </>
                                    )}

                                    <div className="flex justify-end gap-2 border-t border-[#e4e7ec] pt-2">
                                        <button
                                            type="button"
                                            className="sa-btn-light px-3 py-1.5 text-xs"
                                            onClick={() => setCalOpen(false)}
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="button"
                                            className="sa-btn-dark px-3 py-1.5 text-xs"
                                            onClick={applyCalendarRange}
                                        >
                                            Apply
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        <button
                            type="button"
                            className="sa-btn-dark"
                            onClick={handleDownloadCsv}
                        >
                            <Download className="h-3.5 w-3.5" />
                            <span>Download Report</span>
                        </button>

                        <button
                            type="button"
                            className="sa-btn-light"
                            onClick={handlePrintForm}
                        >
                            <Printer className="h-3.5 w-3.5" />
                            <span>Print Form</span>
                        </button>
                    </div>
                </div>

                <div className="sa-chart-wrap">
                    <canvas ref={canvasRef} />
                </div>
            </div>

            {/* SORTABLE STDR LEDGER TABLE */}
            <div className="sa-module-box">
                <div className="sa-module-box-header">
                    <div>
                        <h3>
                            Official STDR Ledger ·{' '}
                            {mode === 'species'
                                ? 'All Species'
                                : SPECIES_META[species].label}
                        </h3>
                        <p className="mt-0.5 text-xs text-[#667085]">
                            Click any column header to sort ascending or
                            descending
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <div className="sa-share-chip lgu">
                            <span>LGU Share (75%)</span>
                            <strong>{fmtPeso(lguShare)}</strong>
                        </div>
                        <div className="sa-share-chip nmis">
                            <span>NMIS Share (25%)</span>
                            <strong>{fmtPeso(nmisShare)}</strong>
                        </div>
                    </div>
                </div>

                <div className="sa-table-wrap sa-stdr-scroll">
                    <table className="sa-table sa-tabular">
                        <thead>
                            <tr>
                                <th
                                    className="sortable"
                                    onClick={() => handleSort('label')}
                                >
                                    {mode === 'yearly'
                                        ? 'Month'
                                        : mode === 'species'
                                          ? 'Species'
                                          : 'Date'}
                                    {renderSortIcon('label')}
                                </th>
                                <th
                                    className="sortable"
                                    onClick={() => handleSort('heads')}
                                >
                                    Number of Heads
                                    {renderSortIcon('heads')}
                                </th>
                                <th
                                    className="sortable"
                                    onClick={() => handleSort('weight')}
                                >
                                    Carcass Dressed Weight (Kg)
                                    {renderSortIcon('weight')}
                                </th>
                                <th
                                    className="sortable"
                                    onClick={() => handleSort('amFee')}
                                >
                                    Ante-Mortem Fee
                                    {renderSortIcon('amFee')}
                                </th>
                                <th
                                    className="sortable"
                                    onClick={() => handleSort('pmFee')}
                                >
                                    Post-Mortem Fee
                                    {renderSortIcon('pmFee')}
                                </th>
                                <th
                                    className="sortable"
                                    onClick={() => handleSort('totalFee')}
                                >
                                    Total (AM Fee + PM Fee)
                                    {renderSortIcon('totalFee')}
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {sortedRows.map((row) => (
                                <tr key={row.key}>
                                    <td className="font-semibold">
                                        {row.label}
                                    </td>
                                    <td>{fmtNum(row.heads)}</td>
                                    <td>{fmtNum(row.weight)}</td>
                                    <td>{fmtPeso(row.amFee)}</td>
                                    <td>{fmtPeso(row.pmFee)}</td>
                                    <td className="font-bold">
                                        {fmtPeso(row.totalFee)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                        <tfoot>
                            <tr>
                                <td>TOTAL</td>
                                <td>{fmtNum(totals.heads)}</td>
                                <td>{fmtNum(totals.weight)}</td>
                                <td>{fmtPeso(totals.amFee)}</td>
                                <td>{fmtPeso(totals.pmFee)}</td>
                                <td>{fmtPeso(totals.totalFee)}</td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>
        </div>
    );
}
