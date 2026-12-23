import { useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { requestService, type RequestFilterQuery, type RequestCounts } from '../services/requestService';

const DEFAULT_COUNTS: RequestCounts = {
  all: 0,
  pending: 0,
  accepted: 0,
  rejected: 0,
};

export const useRequests = (query?: RequestFilterQuery) => {
  const queryClient = useQueryClient();

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['requests', query || {}],
    queryFn: () => requestService.getRequests(query),
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: 'always',
  });

  const loading = isLoading || isFetching;

  const requests = data?.requests ?? [];
  const counts = data?.counts ?? DEFAULT_COUNTS;

  const fetchRequests = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ['requests'] });
  }, [queryClient]);

  const acceptRequest = useCallback(async (id: string) => {
    const updated = await requestService.acceptRequest(id);
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['requests'] }),
      queryClient.invalidateQueries({ queryKey: ['patients'] }),
      queryClient.invalidateQueries({ queryKey: ['doctor', 'stats'] }),
    ]);
    return updated;
  }, [queryClient]);

  const rejectRequest = useCallback(async (id: string, reason?: string) => {
    const updated = await requestService.rejectRequest(id, reason);
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['requests'] }),
      queryClient.invalidateQueries({ queryKey: ['doctor', 'stats'] }),
    ]);
    return updated;
  }, [queryClient]);

  return {
    requests,
    loading,
    totalCount: counts.all,
    pendingCount: counts.pending,
    acceptedCount: counts.accepted,
    rejectedCount: counts.rejected,
    acceptRequest,
    rejectRequest,
    refresh: fetchRequests,
  };
};

export const useConsultationRequests = useRequests;
