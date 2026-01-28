import React, { useState, useMemo } from 'react';
import { DatePicker } from 'antd';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import { Calendar, TrendingUp } from 'lucide-react';
import { useDriverEarnings } from '../../../hooks/drivers/use_driver_earnings';
import { TableSkeleton } from '../../common/ui/loaders';
import { Pagination } from '../../common/ui/pagination';
import type { AdminDriverDetails } from '../../../types/drivers/admin_driver';
import type { RangePickerProps } from 'antd/es/date-picker';

const { RangePicker } = DatePicker;

interface DriverEarningsSectionProps {
  driverDetails: AdminDriverDetails;
}

/**
 * Driver Earnings Section Component
 * Displays payment history with date filtering and pagination
 */
export const DriverEarningsSection: React.FC<DriverEarningsSectionProps> = ({ driverDetails }) => {
  // Get current month start and end dates
  const getCurrentMonthRange = (): [Dayjs, Dayjs] => {
    const today = dayjs();
    const firstDayOfMonth = today.startOf('month');
    return [firstDayOfMonth, today];
  };

  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null]>(getCurrentMonthRange());
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Convert dayjs dates to ISO strings for API
  const startDate = dateRange[0]?.toISOString();
  const endDate = dateRange[1]?.toISOString();

  const { earnings, pagination, isLoading, error } = useDriverEarnings({
    driverId: driverDetails.driverId,
    page: currentPage,
    limit: itemsPerPage,
    startDate,
    endDate,
  });

  // Disable future dates
  const disabledDate: RangePickerProps['disabledDate'] = (current) => {
    if (!current) return false;
    return current.isAfter(dayjs(), 'day');
  };

  // Format date to DD/MM/YYYY
  const formatDate = (date: Date | string): string => {
    return dayjs(date).format('DD/MM/YYYY');
  };

  // Format currency to INR
  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  // Handle date range change
  const handleDateRangeChange = (dates: [Dayjs | null, Dayjs | null] | null) => {
    if (dates) {
      setDateRange(dates);
      setCurrentPage(1); // Reset to first page when date range changes
    } else {
      // Reset to current month if cleared
      setDateRange(getCurrentMonthRange());
      setCurrentPage(1);
    }
  };

  // Handle page change
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // Calculate total earnings for the filtered period
  const totalEarnings = useMemo(() => {
    if (!pagination) return 0;
    // We need to sum all earnings, but we only have current page data
    // For now, we'll show a message that total is for current page
    return earnings.reduce((sum, item) => sum + item.amount, 0);
  }, [earnings, pagination]);

  return (
    <div className="bg-[var(--color-bg-card)] rounded-lg shadow-sm border border-[var(--color-border)] p-4 h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp className="w-5 h-5 text-[var(--color-primary)]" />
        <h3 className="text-lg font-semibold text-[var(--color-text-primary)]">Payment History</h3>
      </div>

      {/* Date Range Picker */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-[var(--color-text-primary)] mb-2">
          Filter by Date Range
        </label>
        <RangePicker
          value={dateRange}
          onChange={handleDateRangeChange}
          disabledDate={disabledDate}
          format="DD/MM/YYYY"
          className="w-full"
          style={{
            width: '100%',
            height: '40px',
          }}
        />
      </div>

      {/* Error State */}
      {error && (
        <div className="mb-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
          <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="flex-1 min-h-0">
          <TableSkeleton
            columns={[
              { width: '25%' },
              { width: '35%' },
              { width: '20%' },
              { width: '20%' },
            ]}
            rowCount={5}
            isTableFixed
          />
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !error && earnings.length === 0 && (
        <div className="flex-1 flex items-center justify-center py-12">
          <div className="text-center">
            <Calendar className="w-12 h-12 text-[var(--color-text-secondary)] mx-auto mb-3 opacity-50" />
            <p className="text-sm font-medium text-[var(--color-text-primary)] mb-1">
              No payment history found
            </p>
            <p className="text-xs text-[var(--color-text-secondary)]">
              {dateRange[0] && dateRange[1]
                ? `No earnings recorded between ${formatDate(dateRange[0].toDate())} and ${formatDate(dateRange[1].toDate())}`
                : 'No earnings recorded for the selected period'}
            </p>
          </div>
        </div>
      )}

      {/* Earnings Table */}
      {!isLoading && !error && earnings.length > 0 && (
        <div className="flex-1 min-h-0 flex flex-col">
          {/* Table */}
          <div className="flex-1 min-h-0 overflow-y-auto border border-[var(--color-border)] rounded-lg">
            <table className="w-full table-fixed">
              <thead className="bg-[var(--color-bg-secondary)] sticky top-0 z-10">
                <tr className="border-b border-[var(--color-border)]">
                  <th className="px-4 py-3 text-left text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wider w-[25%]">
                    Date
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wider w-[35%]">
                    Trip Name
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wider w-[20%]">
                    Amount
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-[var(--color-text-secondary)] uppercase tracking-wider w-[20%]">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-[var(--color-bg-card)] divide-y divide-[var(--color-border)]">
                {earnings.map((earning) => (
                  <tr
                    key={earning.paymentId}
                    className="hover:bg-[var(--color-bg-hover)] transition-colors"
                  >
                    <td className="px-4 py-3 text-sm text-[var(--color-text-primary)]">
                      {formatDate(earning.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-sm text-[var(--color-text-primary)]">
                      {earning.tripDetails.tripName || 'N/A'}
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-[var(--color-text-primary)]">
                      {formatCurrency(earning.amount)}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <span
                        className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          earning.tripDetails.status === 'COMPLETED'
                            ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                            : earning.tripDetails.status === 'CANCELLED'
                            ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                            : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300'
                        }`}
                      >
                        {earning.tripDetails.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <div className="mt-4 pt-4 border-t border-[var(--color-border)]">
              <Pagination
                currentPage={pagination.page}
                totalPages={pagination.totalPages}
                onPageChange={handlePageChange}
              />
            </div>
          )}

          {/* Summary */}
          {pagination && (
            <div className="mt-3 pt-3 border-t border-[var(--color-border)]">
              <div className="flex items-center justify-between text-sm">
                <span className="text-[var(--color-text-secondary)]">
                  Showing {((pagination.page - 1) * pagination.limit) + 1} to{' '}
                  {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
                  {pagination.total} entries
                </span>
                <span className="text-[var(--color-text-primary)] font-medium">
                  Page Total: {formatCurrency(totalEarnings)}
                </span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
