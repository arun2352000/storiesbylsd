import React, { useState, useRef, useEffect } from 'react';

const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];
const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

const formatDisplayDate = (isoDate) => {
    if (!isoDate) return '';
    const [year, month, day] = isoDate.split('-').map(Number);
    if (!year || !month || !day) return isoDate;
    return `${String(day).padStart(2, '0')} ${MONTHS[month - 1].slice(0, 3).toUpperCase()} ${year}`;
};

const toIsoDate = (year, month, day) =>
    `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

const DatePickerField = ({ value, onChange, placeholder = 'EVENT DATE' }) => {
    const today = new Date();
    const initialDate = value ? new Date(value + 'T00:00:00') : today;

    const [isOpen, setIsOpen] = useState(false);
    const [viewYear, setViewYear] = useState(initialDate.getFullYear());
    const [viewMonth, setViewMonth] = useState(initialDate.getMonth());
    const containerRef = useRef(null);

    useEffect(() => {
        if (value) {
            const parsed = new Date(value + 'T00:00:00');
            if (!isNaN(parsed.getTime())) {
                setViewYear(parsed.getFullYear());
                setViewMonth(parsed.getMonth());
            }
        }
    }, [value]);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (containerRef.current && !containerRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        };
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') setIsOpen(false);
        };
        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, []);

    const prevMonth = () => {
        if (viewMonth === 0) {
            setViewMonth(11);
            setViewYear((y) => y - 1);
        } else {
            setViewMonth((m) => m - 1);
        }
    };

    const nextMonth = () => {
        if (viewMonth === 11) {
            setViewMonth(0);
            setViewYear((y) => y + 1);
        } else {
            setViewMonth((m) => m + 1);
        }
    };

    // Build Monday-first 6-row calendar grid
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay(); // 0=Sun..6=Sat
    const startOffset = (firstDayOfMonth + 6) % 7; // 0=Mon..6=Sun
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

    const cells = [];
    for (let i = startOffset - 1; i >= 0; i--) {
        const day = daysInPrevMonth - i;
        const m = viewMonth === 0 ? 11 : viewMonth - 1;
        const y = viewMonth === 0 ? viewYear - 1 : viewYear;
        cells.push({ day, month: m, year: y, inCurrentMonth: false });
    }
    for (let d = 1; d <= daysInMonth; d++) {
        cells.push({ day: d, month: viewMonth, year: viewYear, inCurrentMonth: true });
    }
    const remaining = 42 - cells.length;
    for (let d = 1; d <= remaining; d++) {
        const m = viewMonth === 11 ? 0 : viewMonth + 1;
        const y = viewMonth === 11 ? viewYear + 1 : viewYear;
        cells.push({ day: d, month: m, year: y, inCurrentMonth: false });
    }

    const todayIso = toIsoDate(today.getFullYear(), today.getMonth(), today.getDate());
    const isAtMinMonth =
        viewYear < today.getFullYear() ||
        (viewYear === today.getFullYear() && viewMonth <= today.getMonth());
    const isAtMinYear = viewYear <= today.getFullYear();

    const prevMonthClamped = () => {
        if (isAtMinMonth) return;
        prevMonth();
    };

    const prevYearClamped = () => {
        if (isAtMinYear) return;
        const targetYear = viewYear - 1;
        setViewYear(targetYear);
        if (targetYear === today.getFullYear() && viewMonth < today.getMonth()) {
            setViewMonth(today.getMonth());
        }
    };

    const selectCell = (cell) => {
        const iso = toIsoDate(cell.year, cell.month, cell.day);
        if (iso < todayIso) return;
        onChange(iso);
        setIsOpen(false);
    };

    return (
        <div ref={containerRef} className="relative w-full">
            <button
                type="button"
                onClick={() => setIsOpen((o) => !o)}
                aria-label="Event Date"
                aria-expanded={isOpen}
                className="w-full bg-transparent border border-brand-cream text-brand-cream px-3 sm:px-4 py-2.5 sm:py-3 focus:outline-none focus:border-white transition-colors text-xs sm:text-sm tracking-widest font-light flex items-center justify-between text-left"
            >
                <span className={value ? 'text-brand-cream' : 'text-brand-cream'}>
                    {value ? formatDisplayDate(value) : placeholder}
                </span>
                <svg
                    className="w-4 h-4 text-brand-cream/80 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="1.5"
                        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                </svg>
            </button>

            {isOpen && (
                <div
                    role="dialog"
                    aria-label="Choose event date"
                    className="absolute left-0 top-full mt-2 z-50 w-72 sm:w-80 bg-[#363927]/95 backdrop-blur-md border border-brand-cream p-4 shadow-2xl text-brand-cream"
                >
                    {/* Header */}
                    <div className="flex items-center justify-between mb-4 pb-2 border-b border-brand-cream/25">
                        <div className="flex items-center gap-1">
                            <button
                                type="button"
                                onClick={prevYearClamped}
                                disabled={isAtMinYear}
                                aria-label="Previous year"
                                className="px-1.5 py-1 text-brand-cream/70 hover:text-brand-cream hover:bg-brand-cream/15 transition-colors text-xs disabled:opacity-25 disabled:pointer-events-none"
                                title="Previous Year"
                            >
                                &laquo;
                            </button>
                            <button
                                type="button"
                                onClick={prevMonthClamped}
                                disabled={isAtMinMonth}
                                aria-label="Previous month"
                                className="px-2 py-1 text-brand-cream hover:bg-brand-cream/15 transition-colors text-xs disabled:opacity-25 disabled:pointer-events-none"
                                title="Previous Month"
                            >
                                &lsaquo;
                            </button>
                        </div>

                        <div className="text-xs sm:text-sm tracking-[0.2em] uppercase font-normal text-brand-cream">
                            {MONTHS[viewMonth]} {viewYear}
                        </div>

                        <div className="flex items-center gap-1">
                            <button
                                type="button"
                                onClick={nextMonth}
                                aria-label="Next month"
                                className="px-2 py-1 text-brand-cream hover:bg-brand-cream/15 transition-colors text-xs"
                                title="Next Month"
                            >
                                &rsaquo;
                            </button>
                            <button
                                type="button"
                                onClick={() => setViewYear((y) => y + 1)}
                                aria-label="Next year"
                                className="px-1.5 py-1 text-brand-cream/70 hover:text-brand-cream hover:bg-brand-cream/15 transition-colors text-xs"
                                title="Next Year"
                            >
                                &raquo;
                            </button>
                        </div>
                    </div>

                    {/* Weekday labels */}
                    <div className="grid grid-cols-7 gap-1 mb-2 text-center">
                        {WEEKDAYS.map((day) => (
                            <div
                                key={day}
                                className="text-[10px] tracking-widest uppercase text-brand-cream/60 py-1"
                            >
                                {day}
                            </div>
                        ))}
                    </div>

                    {/* Days grid */}
                    <div className="grid grid-cols-7 gap-1 text-center">
                        {cells.map((cell, idx) => {
                            const iso = toIsoDate(cell.year, cell.month, cell.day);
                            const isPast = iso < todayIso;
                            const isSelected = value === iso;
                            const isToday = iso === todayIso;

                            return (
                                <button
                                    key={idx}
                                    type="button"
                                    disabled={isPast}
                                    onClick={() => selectCell(cell)}
                                    className={`h-8 text-xs tracking-wider transition-colors flex items-center justify-center ${
                                        isPast
                                            ? 'text-brand-cream/25 cursor-not-allowed'
                                            : isSelected
                                                ? 'bg-brand-cream text-[#424530] font-medium'
                                                : cell.inCurrentMonth
                                                    ? 'text-brand-cream hover:bg-brand-cream/20'
                                                    : 'text-brand-cream/35 hover:bg-brand-cream/10'
                                    } ${isToday && !isSelected ? 'border border-brand-cream/60' : ''}`}
                                >
                                    {cell.day}
                                </button>
                            );
                        })}
                    </div>

                    {/* Footer actions */}
                    <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-brand-cream/25 text-[11px] tracking-widest uppercase">
                        <button
                            type="button"
                            onClick={() => {
                                onChange('');
                                setIsOpen(false);
                            }}
                            className="text-brand-cream/70 hover:text-brand-cream transition-colors"
                        >
                            Clear
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setViewYear(today.getFullYear());
                                setViewMonth(today.getMonth());
                                onChange(todayIso);
                                setIsOpen(false);
                            }}
                            className="text-brand-cream/90 hover:text-brand-cream transition-colors"
                        >
                            Today
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DatePickerField;
