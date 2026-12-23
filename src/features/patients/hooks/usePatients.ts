import { useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { Patient, PatientStatus } from '../types';
import { patientService, type PatientFilterQuery } from '../services/patientService';

export const usePatients = (initialQuery?: PatientFilterQuery) => {
  const queryClient = useQueryClient();
  const queryKey = ['patients', initialQuery || {}] as const;

  const { data, isLoading, isFetching } = useQuery({
    queryKey,
    queryFn: () => patientService.getPatients(initialQuery),
    staleTime: 0,
    gcTime: 0,
    refetchOnMount: 'always',
  });

  const loading = isLoading || isFetching;

  const patients = data?.patients ?? [];
  const total = data?.total ?? 0;
  const counts = {
    All: data?.counts.all ?? 0,
    Completed: data?.counts.completed ?? 0,
    Uncompleted: data?.counts.uncompleted ?? 0,
  };

  const fetchPatients = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ['patients'] });
  }, [queryClient]);

  const addPatient = useCallback(async (newPatient: Omit<Patient, 'id'>) => {
    const created = await patientService.addPatient(newPatient);
    await queryClient.invalidateQueries({ queryKey: ['patients'] });
    return created;
  }, [queryClient]);

  const updatePatientStatus = useCallback(async (id: number | string, status: PatientStatus) => {
    await patientService.updatePatientStatus(id, status);
    queryClient.setQueriesData<{
      patients: Patient[];
      total: number;
      counts: { all: number; completed: number; uncompleted: number };
    }>({ queryKey: ['patients'] }, (old) => {
      if (!old) return old;
      const target = old.patients.find((p) => String(p.id) === String(id));
      const wasCompleted = target?.status === 'Completed';
      const nowCompleted = status === 'Completed';
      const completedDelta = wasCompleted === nowCompleted ? 0 : nowCompleted ? 1 : -1;
      return {
        ...old,
        patients: old.patients.map((p) => (String(p.id) === String(id) ? { ...p, status } : p)),
        counts: {
          ...old.counts,
          completed: Math.max(0, old.counts.completed + completedDelta),
          uncompleted: Math.max(0, old.counts.uncompleted - completedDelta),
        },
      };
    });
    await queryClient.invalidateQueries({ queryKey: ['patients'] });
  }, [queryClient]);

  return {
    patients,
    total,
    counts,
    loading,
    addPatient,
    updatePatientStatus,
    fetchPatients,
    refresh: fetchPatients,
  };
};
