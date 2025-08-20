'use client';

import { Calendar } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { clsx } from 'clsx';

interface DateRangePickerProps {
  startDate?: string;
  endDate?: string;
  onStartDateChange: (date: string | undefined) => void;
  onEndDateChange: (date: string | undefined) => void;
  className?: string;
}

export function DateRangePicker({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  className
}: DateRangePickerProps) {
  const today = new Date().toISOString().split('T')[0];
  const oneYearAgo = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const handleStartDateChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    onStartDateChange(value || undefined);
  };

  const handleEndDateChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    onEndDateChange(value || undefined);
  };

  const handleQuickSelect = (days: number) => {
    const end = new Date();
    const start = new Date(end.getTime() - days * 24 * 60 * 60 * 1000);
    
    onStartDateChange(start.toISOString().split('T')[0]);
    onEndDateChange(end.toISOString().split('T')[0]);
  };

  const handleClear = () => {
    onStartDateChange(undefined);
    onEndDateChange(undefined);
  };

  return (
    <div className={clsx('space-y-3', className)}>
      <div className="flex items-center space-x-2 mb-2">
        <Calendar className="h-4 w-4 text-muted-foreground" />
        <label className="text-xs font-medium text-muted-foreground">
          Date Range
        </label>
      </div>

      {/* Quick Select Buttons */}
      <div className="grid grid-cols-2 gap-2 mb-3">
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleQuickSelect(7)}
          className="text-xs"
        >
          Last 7 Days
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleQuickSelect(30)}
          className="text-xs"
        >
          Last 30 Days
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleQuickSelect(90)}
          className="text-xs"
        >
          Last 90 Days
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleQuickSelect(365)}
          className="text-xs"
        >
          Last Year
        </Button>
      </div>

      {/* Date Inputs */}
      <div className="space-y-2">
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">
            Start Date
          </label>
          <input
            type="date"
            value={startDate || ''}
            onChange={handleStartDateChange}
            max={endDate || today}
            min={oneYearAgo}
            className="w-full px-3 py-2 text-sm border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">
            End Date
          </label>
          <input
            type="date"
            value={endDate || ''}
            onChange={handleEndDateChange}
            min={startDate || oneYearAgo}
            max={today}
            className="w-full px-3 py-2 text-sm border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
          />
        </div>
      </div>

      {/* Clear Button */}
      {(startDate || endDate) && (
        <Button
          variant="outline"
          size="sm"
          onClick={handleClear}
          className="w-full text-xs"
        >
          Clear Dates
        </Button>
      )}

      {/* Validation Message */}
      {startDate && endDate && startDate > endDate && (
        <div className="text-xs text-danger">
          Start date cannot be after end date
        </div>
      )}
    </div>
  );
}