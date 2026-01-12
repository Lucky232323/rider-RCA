"use client"

import * as React from "react"
import { format } from "date-fns"
import { Calendar as CalendarIcon } from "lucide-react"
import { DateRange } from "react-day-picker"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"

interface DatePickerWithRangeProps {
    className?: string
    date: DateRange | undefined
    setDate: (date: DateRange | undefined) => void
}

export function DatePickerWithRange({
    className,
    date,
    setDate,
}: DatePickerWithRangeProps) {
    const [open, setOpen] = React.useState(false);

    // Helpers to generate ranges
    const days = Array.from({ length: 31 }, (_, i) => i + 1);
    const months = Array.from({ length: 12 }, (_, i) => i + 1);
    const years = Array.from({ length: 151 }, (_, i) => 1950 + i);

    const handleUpdate = (type: 'from' | 'to', field: 'day' | 'month' | 'year', value: string) => {
        const val = parseInt(value);
        if (isNaN(val)) return;

        const current = type === 'from' ? (date?.from || new Date()) : (date?.to || new Date());
        let newDate = new Date(current);

        if (field === 'day') newDate.setDate(val);
        if (field === 'month') newDate.setMonth(val - 1);
        if (field === 'year') newDate.setFullYear(val);

        const newRange: DateRange = {
            from: type === 'from' ? newDate : date?.from,
            to: type === 'to' ? newDate : date?.to
        };

        // Ensure validity if needed, or just set
        setDate(newRange);
    };

    const handleClear = () => {
        setDate(undefined);
        setOpen(false);
    };

    const handleToday = () => {
        const today = new Date();
        setDate({ from: today, to: today });
    };

    const renderSelects = (type: 'from' | 'to') => {
        const current = type === 'from' ? date?.from : date?.to;
        return (
            <div className="flex gap-2">
                <select
                    className="p-2 border rounded-md text-sm bg-transparent"
                    value={current?.getDate() || ''}
                    onChange={(e) => handleUpdate(type, 'day', e.target.value)}
                >
                    <option value="" disabled>DD</option>
                    {days.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
                <select
                    className="p-2 border rounded-md text-sm bg-transparent"
                    value={current ? current.getMonth() + 1 : ''}
                    onChange={(e) => handleUpdate(type, 'month', e.target.value)}
                >
                    <option value="" disabled>MM</option>
                    {months.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
                <select
                    className="p-2 border rounded-md text-sm bg-transparent"
                    value={current?.getFullYear() || ''}
                    onChange={(e) => handleUpdate(type, 'year', e.target.value)}
                >
                    <option value="" disabled>YYYY</option>
                    {years.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
            </div>
        );
    };

    return (
        <div className={cn("grid gap-2", className)}>
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Button
                        id="date"
                        variant={"outline"}
                        className={cn(
                            "w-[300px] justify-start text-left font-normal",
                            !date && "text-muted-foreground",
                            className
                        )}
                    >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {date?.from ? (
                            date.to ? (
                                <>
                                    {format(date.from, "LLL dd, y")} -{" "}
                                    {format(date.to, "LLL dd, y")}
                                </>
                            ) : (
                                format(date.from, "LLL dd, y")
                            )
                        ) : (
                            <span>Pick a date</span>
                        )}
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-4" align="center">
                    <div className="flex flex-col gap-4">
                        <div className="space-y-2">
                            <span className="text-xs font-semibold text-muted-foreground uppercase">Start Date</span>
                            {renderSelects('from')}
                        </div>
                        <div className="space-y-2">
                            <span className="text-xs font-semibold text-muted-foreground uppercase">End Date</span>
                            {renderSelects('to')}
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t mt-2">
                            <button
                                onClick={handleClear}
                                className="text-sm font-medium text-red-500 hover:text-red-600 transition-colors"
                            >
                                Clear
                            </button>
                            <button
                                onClick={handleToday}
                                className="text-sm font-medium text-blue-500 hover:text-blue-600 transition-colors"
                            >
                                Today
                            </button>
                        </div>
                    </div>
                </PopoverContent>
            </Popover>
        </div>
    )
}
