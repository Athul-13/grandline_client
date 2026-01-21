import { useQuery } from '@tanstack/react-query';
import { driverService } from '../../services/api/driver_service';
import type { GetDriverEarningsRequest, GetDriverEarningsResponse } from '../../types/drivers/admin_driver';
import { sanitizeErrorMessage } from '../../utils/error_sanitizer';
import { useCallback, useMemo } from 'react';

interface UseDriverEarningsParams {
  driverId: string;
  page?: number;
  limit?: number;
  startDate?: string;
  endDate?: string;
}

interface UseDriverEarningsReturn {
  earnings: GetDriverEarningsResponse['earnings'];
  pagination: GetDriverEarningsResponse['pagination'] | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

/**
 * Hook for fetching and managing driver earnings
 * Uses React Query for caching and automatic refetching
 */
export const useDriverEarnings = (params: UseDriverEarningsParams): UseDriverEarningsReturn => {
  // Build query key for React Query
  const queryKey = useMemo(() => {
    return [
      'driverEarnings',
      params.driverId,
      params.page,
      params.limit,
      params.startDate,
      params.endDate,
    ];
  }, [
    params.driverId,
    params.page,
    params.limit,
    params.startDate,
    params.endDate,
  ]);

  const {
    data,
    isLoading,
    error,
    refetch,
  } = useQuery<GetDriverEarningsResponse, Error>({
    queryKey: queryKey,
    queryFn: async () => {
      const requestParams: GetDriverEarningsRequest = {
        driverId: params.driverId,
        page: params.page || 1,
        limit: params.limit || 20,
      };

      // Add date filters if provided
      if (params.startDate) {
        requestParams.startDate = params.startDate;
      }
      if (params.endDate) {
        requestParams.endDate = params.endDate;
      }

      const response = await driverService.getDriverEarnings(requestParams);
      return response;
    },
    enabled: !!params.driverId, // Only fetch if driverId is provided
    placeholderData: (previousData) => previousData,
    staleTime: 1000 * 60 * 2, // 2 minutes
  });

  const memoizedRefetch = useCallback(() => {
    refetch();
  }, [refetch]);

  return {
    earnings: (data as GetDriverEarningsResponse | undefined)?.earnings || [],
    pagination: (data as GetDriverEarningsResponse | undefined)?.pagination || null,
    isLoading,
    error: error ? sanitizeErrorMessage(error) : null,
    refetch: memoizedRefetch,
  };
};
