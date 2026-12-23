import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  RotateCw,
  UserPlus,
  Inbox,
  CheckCircle2,
  Calendar,
  Download,
} from 'lucide-react';
import {
  DoctorStats,
  DoctorQuickRequestsDrawer,
  DoctorClinicalInsights,
} from '../components';
import {
  RecentPatientsWidget,
  PatientDetailModal,
  AddPatientModal,
  usePatients,
  type Patient,
  type PatientStatus,
} from '@/features/patients';
import { useDoctorStats } from '../hooks/useDoctorStats';
import { ROUTES } from '@/shared/config/routes';
import { useAuth } from '@/features/auth/hooks/useAuth';
import {
  DoctorSearchFilterStrip,
  type FilterSelectConfig,
  type FilterPillConfig,
} from '@/shared/ui/DoctorSearchFilterStrip';
import './DoctorDashboardPage.css';

type DashboardTabFilter = 'all' | 'uncompleted' | 'completed';

export const DoctorDashboardPage: React.FC = React.memo(() => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [activeTab, setActiveTab] = useState<DashboardTabFilter>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [selectedSource, setSelectedSource] = useState<string>('All');

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 280);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const effectiveStatus = useMemo(() => {
    if (activeTab === 'uncompleted') return 'Uncompleted';
    if (activeTab === 'completed') return 'Completed';
    return selectedStatus;
  }, [activeTab, selectedStatus]);

  const queryParams = useMemo(() => ({
    search: debouncedSearch.trim() || undefined,
    status: effectiveStatus,
    source: selectedSource,
    page: 1,
    limit: 10,
  }), [debouncedSearch, effectiveStatus, selectedSource]);

  const {
    patients,
    counts,
    loading: patientsLoading,
    fetchPatients,
    addPatient,
    updatePatientStatus,
  } = usePatients(queryParams);
  const {
    stats,
    loading: statsLoading,
    refreshStats,
  } = useDoctorStats();

  const doctorGreetingName = user?.name || 'Dr. Ahalya T.S.';

  const doctorInitials = useMemo(() => {
    return doctorGreetingName
      .split(' ')
      .map((part) => part.replace(/[^a-zA-Z]/g, ''))
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0])
      .join('')
      .toUpperCase() || 'DR';
  }, [doctorGreetingName]);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [isRequestsDrawerOpen, setIsRequestsDrawerOpen] = useState<boolean>(false);
  const [detailPatient, setDetailPatient] = useState<Patient | null>(null);
  const [updatingPatientId, setUpdatingPatientId] = useState<number | string | null>(null);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  const timeGreeting = useMemo(() => {
    const hours = new Date().getHours();
    if (hours < 12) return 'Good Morning';
    if (hours < 17) return 'Good Afternoon';
    return 'Good Evening';
  }, []);

  const todayFormatted = useMemo(() => {
    return new Date().toLocaleDateString('en-IN', {
      weekday: 'long',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }, []);

  const doshaMetrics = useMemo(() => {
    let vata = 0;
    let pitta = 0;
    let kapha = 0;

    patients.forEach((p) => {
      const cond = (p.condition || '').toLowerCase();
      if (
        cond.includes('joint') ||
        cond.includes('arthrit') ||
        cond.includes('nerve') ||
        cond.includes('insomnia') ||
        cond.includes('stress') ||
        cond.includes('pain') ||
        cond.includes('anxiety')
      ) {
        vata += 2;
      } else if (
        cond.includes('digest') ||
        cond.includes('skin') ||
        cond.includes('acid') ||
        cond.includes('liver') ||
        cond.includes('burn') ||
        cond.includes('inflam')
      ) {
        pitta += 2;
      } else if (
        cond.includes('respirat') ||
        cond.includes('asthma') ||
        cond.includes('weight') ||
        cond.includes('sinus') ||
        cond.includes('letharg')
      ) {
        kapha += 2;
      } else {
        vata += 1;
        pitta += 1;
        kapha += 1;
      }
    });

    const total = vata + pitta + kapha || 1;
    const vataPct = Math.round((vata / total) * 100);
    const pittaPct = Math.round((pitta / total) * 100);
    const kaphaPct = Math.max(10, 100 - vataPct - pittaPct);

    return {
      vata: Math.max(15, vataPct),
      pitta: Math.max(15, pittaPct),
      kapha: kaphaPct,
    };
  }, [patients]);

  const handleSyncAll = useCallback(async () => {
    setIsSyncing(true);
    try {
      await Promise.all([
        fetchPatients(),
        refreshStats(),
      ]);
      setSuccessBanner('Dashboard refreshed');
      setTimeout(() => setSuccessBanner(null), 3000);
    } finally {
      setIsSyncing(false);
    }
  }, [fetchPatients, refreshStats]);

  const handleExportCSV = useCallback(() => {
    if (patients.length === 0) return;
    const headers = ['ID', 'Name', 'Phone', 'Gender', 'Condition', 'Source', 'Status'];
    const rows = patients.map((p) => [
      `"${p.id}"`,
      `"${p.name.replace(/"/g, '""')}"`,
      `"${p.phone || ''}"`,
      `"${p.gender || ''}"`,
      `"${(p.condition || '').replace(/"/g, '""')}"`,
      `"${p.source || 'doctor'}"`,
      `"${p.status}"`,
    ]);
    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `jeevayur_patient_registry_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setSuccessBanner(`Exported ${patients.length} patient records to CSV`);
    setTimeout(() => setSuccessBanner(null), 3000);
  }, [patients]);

  const handleTogglePatientStatus = useCallback(
    async (patient: Patient) => {
      const targetStatus: PatientStatus =
        patient.status === 'Completed' ? 'Uncompleted' : 'Completed';
      setUpdatingPatientId(patient.id);
      try {
        await updatePatientStatus(patient.id, targetStatus);
        setSuccessBanner(
          `Patient ${patient.name} marked as ${targetStatus}`
        );
        setTimeout(() => setSuccessBanner(null), 3500);
        refreshStats();
      } finally {
        setUpdatingPatientId(null);
      }
    },
    [updatePatientStatus, refreshStats]
  );

  const handleReset = useCallback(() => {
    setSearchQuery('');
    setDebouncedSearch('');
    setActiveTab('all');
    setSelectedStatus('All');
    setSelectedSource('All');
  }, []);

  const uncompletedCount = counts.Uncompleted;
  const completedCount = counts.Completed;
  const totalPatientsCount = counts.All;

  const interactiveStats = useMemo(() => {
    return stats.map((item) => {
      if (item.id === 'consultation-requests') {
        return {
          ...item,
          link: undefined,
          onClick: () => setIsRequestsDrawerOpen(true),
        };
      }
      if (item.id === 'total-patients') {
        return {
          ...item,
          onClick: () => {
            setActiveTab('all');
            setSelectedStatus('All');
            setSelectedSource('All');
          },
        };
      }
      if (item.id === 'active-patients') {
        return {
          ...item,
          onClick: () => {
            setActiveTab('uncompleted');
            setSelectedStatus('Uncompleted');
          },
        };
      }
      if (item.id === 'active-treatments') {
        return {
          ...item,
          onClick: () => {
            setActiveTab('completed');
            setSelectedStatus('Completed');
          },
        };
      }
      return item;
    });
  }, [stats]);

  const selectFilters: FilterSelectConfig[] = useMemo(() => [
    {
      id: 'status-filter',
      value: selectedStatus,
      ariaLabel: 'Filter by clinical status',
      onChange: setSelectedStatus,
      options: [
        { value: 'All', label: 'All Statuses' },
        { value: 'Uncompleted', label: 'Active in Care' },
        { value: 'Completed', label: 'Completed' },
      ],
    },
    {
      id: 'source-filter',
      value: selectedSource,
      ariaLabel: 'Filter by patient source',
      onChange: setSelectedSource,
      options: [
        { value: 'All', label: 'All Sources' },
        { value: 'website', label: 'Website Bookings' },
        { value: 'doctor', label: 'Doctor Added' },
      ],
    },
  ], [selectedStatus, selectedSource]);

  const pendingRequestsCount = useMemo(() => {
    const statItem = stats.find((s) => s.id === 'consultation-requests');
    if (!statItem) return 0;
    const num = parseInt(statItem.value, 10);
    return isNaN(num) ? 0 : num;
  }, [stats]);

  const pills: FilterPillConfig[] = useMemo(() => [
    {
      id: 'all',
      label: 'All Patients',
      count: totalPatientsCount,
      isActive: activeTab === 'all' && selectedStatus === 'All',
      onClick: () => {
        setActiveTab('all');
        setSelectedStatus('All');
      },
    },
    {
      id: 'uncompleted',
      label: 'Active in Care',
      count: uncompletedCount,
      isActive: activeTab === 'uncompleted' || selectedStatus === 'Uncompleted',
      onClick: () => {
        setActiveTab('uncompleted');
        setSelectedStatus('Uncompleted');
      },
    },
    {
      id: 'completed',
      label: 'Completed',
      count: completedCount,
      isActive: activeTab === 'completed' || selectedStatus === 'Completed',
      onClick: () => {
        setActiveTab('completed');
        setSelectedStatus('Completed');
      },
    },
  ], [activeTab, selectedStatus, totalPatientsCount, uncompletedCount, completedCount]);

  return (
    <div className="doctor-dashboard-content">
      {successBanner && (
        <div className="doctor-dashboard-toast">
          <CheckCircle2 size={16} />
          <span>{successBanner}</span>
        </div>
      )}

      <div className="doctor-modern-hero">
        <div className="doctor-modern-hero__pattern" />
        <div className="doctor-modern-hero__left">
          <div className="doctor-modern-hero__avatar-box">
            <div className="doctor-modern-hero__avatar">
              <span>{doctorInitials}</span>
            </div>
            <span className="doctor-modern-hero__status-ring" title="Online" />
          </div>

          <div className="doctor-modern-hero__details">
            <div className="doctor-modern-hero__meta-pill-row">
              <span className="doctor-modern-hero__date-pill">
                <Calendar size={12} />
                <span>{todayFormatted}</span>
              </span>
            </div>

            <h1 className="doctor-modern-hero__title">
              {timeGreeting}, <span className="doctor-modern-hero__title-accent">{doctorGreetingName}</span>
            </h1>

            <p className="doctor-modern-hero__subtitle">
              Overview of patient records, consultation requests, and clinical care.
            </p>
          </div>
        </div>

        <div className="doctor-modern-hero__actions">
          <button
            type="button"
            className={`doctor-hero-btn doctor-hero-btn--sync ${isSyncing ? 'is-syncing' : ''}`}
            onClick={handleSyncAll}
            disabled={isSyncing}
            title="Refresh dashboard data"
          >
            <RotateCw size={14} className={isSyncing ? 'spin-icon' : ''} />
            <span>{isSyncing ? 'Refreshing...' : 'Refresh'}</span>
          </button>

          {patients.length > 0 && (
            <button
              type="button"
              className="doctor-hero-btn doctor-hero-btn--sync"
              onClick={handleExportCSV}
              title="Export patient records to CSV"
            >
              <Download size={14} />
              <span>Export CSV</span>
            </button>
          )}

          <button
            type="button"
            className="doctor-hero-btn doctor-hero-btn--inbound"
            onClick={() => setIsRequestsDrawerOpen(true)}
          >
            <Inbox size={15} />
            <span>Requests</span>
            {pendingRequestsCount > 0 && (
              <span className="doctor-hero-btn__badge">{pendingRequestsCount}</span>
            )}
          </button>

          <button
            type="button"
            className="doctor-hero-btn doctor-hero-btn--primary"
            onClick={() => setIsAddModalOpen(true)}
          >
            <UserPlus size={15} />
            <span>Add Patient</span>
          </button>
        </div>
      </div>

      <DoctorStats stats={interactiveStats} loading={statsLoading || isSyncing} />

      <DoctorClinicalInsights
        doshaMetrics={doshaMetrics}
        activeCount={uncompletedCount}
        completedCount={completedCount}
        totalCount={totalPatientsCount}
        onFilterActive={() => {
          setActiveTab('uncompleted');
          setSelectedStatus('Uncompleted');
        }}
        onFilterCompleted={() => {
          setActiveTab('completed');
          setSelectedStatus('Completed');
        }}
      />

      <DoctorSearchFilterStrip
        searchPlaceholder="Search patients by name, contact, or condition..."
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        selectFilters={selectFilters}
        onReset={handleReset}
        resetTitle="Reset dashboard filters"
        pills={pills}
        isLoading={patientsLoading || statsLoading || isSyncing}
      />

      <div className="doctor-dashboard-main">
        <RecentPatientsWidget
          patients={patients}
          isLoading={patientsLoading || isSyncing}
          searchFilter={searchQuery}
          onViewAll={() => navigate(ROUTES.DOCTOR_PATIENTS)}
          onViewDetails={(patient) => setDetailPatient(patient)}
          onToggleStatus={handleTogglePatientStatus}
          onAddPatient={() => setIsAddModalOpen(true)}
          updatingPatientId={updatingPatientId}
        />
      </div>

      <DoctorQuickRequestsDrawer
        isOpen={isRequestsDrawerOpen}
        onClose={() => setIsRequestsDrawerOpen(false)}
        onAccepted={(req) => {
          handleSyncAll();
          setSuccessBanner(`Accepted consultation request for ${req.patientName}`);
          setTimeout(() => setSuccessBanner(null), 3500);
        }}
      />

      <PatientDetailModal
        patient={detailPatient}
        isOpen={Boolean(detailPatient)}
        isLoading={false}
        isStatusUpdating={Boolean(detailPatient && updatingPatientId === detailPatient.id)}
        onClose={() => setDetailPatient(null)}
        onToggleStatus={handleTogglePatientStatus}
      />

      <AddPatientModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddPatient={async (data) => {
          const created = await addPatient(data);
          setSuccessBanner(`Patient ${created.name} registered successfully`);
          setTimeout(() => setSuccessBanner(null), 3500);
          refreshStats();
          return created;
        }}
      />
    </div>
  );
});

DoctorDashboardPage.displayName = 'DoctorDashboardPage';
