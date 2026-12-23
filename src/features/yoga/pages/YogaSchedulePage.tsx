import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Video,
  MapPin,
  Clock,
  Award,
  MessageCircle,
  Inbox,
  User,
  Leaf,
} from 'lucide-react';
import { useYogaSchedule } from '../hooks/useYogaSchedule';
import { YogaProgramImageCard } from '../components/YogaProgramImageCard';
import { YogaBookingCard } from '../components/YogaBookingCard';
import { YogaTimetableCardSkeleton } from '../components/YogaScheduleSkeleton';
import { TreatmentCardSkeleton } from '@/features/services/components/TreatmentCardSkeleton';
import { YOGAATHMA_DATA } from '../data/yogaathmaData';
import { CLINIC_CONTACT } from '@/shared/config/clinicContact';
import { galleryService } from '@/features/gallery/services/galleryService';
import type { YogaProgram } from '../data/yogaathmaData';
import { Footer } from '@/shared/layout';
import type { DayOfWeek, YogaFormat } from '../types/yoga.types';
import {
  fadeUpVariants,
  rowContainerVariants,
  rowFadeUpVariants,
} from '@/shared/lib/animations';
import { useGridColumns } from '@/shared/lib/useGridColumns';
import './YogaSchedulePage.css';

const DAYS_OF_WEEK: { key: DayOfWeek; label: string }[] = [
  { key: 'Monday', label: 'Mon' },
  { key: 'Tuesday', label: 'Tue' },
  { key: 'Wednesday', label: 'Wed' },
  { key: 'Thursday', label: 'Thu' },
  { key: 'Friday', label: 'Fri' },
  { key: 'Saturday', label: 'Sat' },
  { key: 'Sunday', label: 'Sun' },
];

export const YogaSchedulePage: React.FC = React.memo(() => {
  const {
    sessions,
    filteredSessions,
    isLoading,
    selectedDay,
    setSelectedDay,
    selectedFormat,
    setSelectedFormat,
  } = useYogaSchedule();

  useEffect(() => {
    setSelectedDay('Monday');
  }, [setSelectedDay]);

  const activeDay = (selectedDay === 'All' ? 'Monday' : selectedDay) as DayOfWeek;
  const activeFormat = (selectedFormat || 'all') as YogaFormat | 'all';
  const [activeProgramFilter, setActiveProgramFilter] = useState<string>('all');
  const [selectedProgramId, setSelectedProgramId] = useState<string>('');
  const yogaGridRef = useRef<HTMLDivElement>(null);
  const yogaCols = useGridColumns(yogaGridRef, 4);
  const queryClient = useQueryClient();

  const { hero } = YOGAATHMA_DATA;

  const { data: programs = [], isLoading: isProgramsLoading } = useQuery<YogaProgram[]>({
    queryKey: ['yoga', 'programs'],
    queryFn: async () => {
      try {
        const galleryResult = await galleryService.getItems('yoga');
        if (galleryResult.items.length > 0) {
          return galleryResult.items.map((item, index) => ({
            id: item.id,
            number: String(index + 1).padStart(2, '0'),
            title: item.title,
            tagline: '',
            categoryTag: '',
            accentColor: '#1B6B50',
            description: item.description?.trim() || '',
            image: item.imageUrl,
            idealForTitle: '',
            idealFor: [],
            focus: '',
            format: '',
            duration: '',
          }));
        }
      } catch {
      }
      return [];
    },
  });

  useEffect(() => {
    return galleryService.subscribe(() => {
      queryClient.invalidateQueries({ queryKey: ['yoga', 'programs'] });
    });
  }, [queryClient]);

  const whatsappHeroUrl = CLINIC_CONTACT.getWhatsappUrl(hero.whatsappMessage);

  const programFilters = useMemo(() => {
    const set = new Set<string>();
    programs.forEach((p) => {
      if (p.categoryTag && p.categoryTag.trim()) set.add(p.categoryTag.trim());
      if (p.format && p.format.trim()) set.add(p.format.trim());
    });
    return Array.from(set);
  }, [programs]);

  const filteredPrograms = useMemo(() => {
    if (activeProgramFilter === 'all') return programs;
    return programs.filter((p) => {
      const matchCategory = p.categoryTag?.toLowerCase() === activeProgramFilter.toLowerCase();
      const matchFormat = p.format?.toLowerCase() === activeProgramFilter.toLowerCase();
      return matchCategory || matchFormat;
    });
  }, [programs, activeProgramFilter]);

  useEffect(() => {
    if (filteredPrograms.length > 0) {
      const exists = filteredPrograms.some((p) => p.id === selectedProgramId);
      if (!exists) {
        setSelectedProgramId(filteredPrograms[0].id);
      }
    }
  }, [filteredPrograms, selectedProgramId]);

  const dayCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    DAYS_OF_WEEK.forEach(({ key }) => {
      counts[key] = sessions.filter((s) => s.days.includes(key)).length;
    });
    return counts;
  }, [sessions]);

  const formatCounts = useMemo(() => {
    const onDay = sessions.filter((s) => s.days.includes(activeDay));
    return {
      all: onDay.length,
      offline: onDay.filter((s) => s.format === 'offline').length,
      online: onDay.filter((s) => s.format === 'online').length,
    };
  }, [sessions, activeDay]);

  return (
    <div className="yoga-page-shell">

      <main className="yoga-page">
        <header className="yoga-hero-section">
          <div className="yoga-container">
            <motion.div
              className="yoga-editorial-header"
              variants={fadeUpVariants}
              initial="hidden"
              animate="visible"
            >
              <div className="editorial-eyebrow">
                <span className="editorial-eyebrow-text">Authentic Yogaathma</span>
                <span className="editorial-eyebrow-line" />
              </div>

              <div className="editorial-grid">
                <div className="editorial-left">
                  <h1 className="editorial-headline">
                    Yoga for Mind, Body <span className="editorial-italic">&amp; Spirit</span>
                  </h1>
                </div>

                <div className="editorial-right">
                  <p className="editorial-description">
                    Personalized yoga practices, therapeutic movement, and breath awareness guided by experienced Yogacharyas.
                  </p>
                  <div className="editorial-action">
                    <a
                      href={whatsappHeroUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="editorial-action-btn"
                    >
                      <MessageCircle size={15} />
                      <span>Reserve a Session</span>
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </header>

        <section id="yoga-programs" className="yoga-programs-section">
          <div className="yoga-container">
            <div className="yoga-section-header text-center">
              <h2 className="yoga-section-heading">Yoga Gallery</h2>
              <p className="yoga-section-desc">
                Explore photos from our yoga and mindfulness sessions.
              </p>
            </div>

            {isProgramsLoading ? (
              <div className="yoga-programs-grid" role="status" aria-label="Loading yoga programs">
                <TreatmentCardSkeleton />
              </div>
            ) : programs.length === 0 ? (
              <div className="yoga-empty-state-large">
                <Leaf size={48} className="yoga-empty-icon-large" />
                <h3 className="yoga-empty-title-large">No Yoga Gallery Photos Yet</h3>
                <p className="yoga-empty-desc-large">
                  Yoga gallery photos will be updated shortly.
                </p>
              </div>
            ) : (
              <>
                {programFilters.length > 0 && (
                  <div className="yoga-programs-filter-bar">
                    <button
                      type="button"
                      className={`yoga-quick-tab ${activeProgramFilter === 'all' ? 'is-active' : ''}`}
                      onClick={() => setActiveProgramFilter('all')}
                    >
                      All Programs ({programs.length})
                    </button>
                    {programFilters.map((tag) => {
                      const count = programs.filter(
                        (p) => p.categoryTag?.toLowerCase() === tag.toLowerCase() || p.format?.toLowerCase() === tag.toLowerCase()
                      ).length;
                      return (
                        <button
                          key={tag}
                          type="button"
                          className={`yoga-quick-tab ${activeProgramFilter.toLowerCase() === tag.toLowerCase() ? 'is-active' : ''}`}
                          onClick={() => setActiveProgramFilter(tag)}
                        >
                          {tag} ({count})
                        </button>
                      );
                    })}
                  </div>
                )}

                <motion.div
                  ref={yogaGridRef}
                  className="yoga-images-grid"
                  variants={rowContainerVariants}
                  initial="hidden"
                  animate="visible"
                >
                  {filteredPrograms.map((program, index) => {
                    const rowIndex = Math.floor(index / (yogaCols || 1));
                    return (
                      <motion.div
                        key={program.id}
                        variants={rowFadeUpVariants}
                        custom={rowIndex}
                        viewport={{ once: true, amount: 0.1 }}
                      >
                        <YogaProgramImageCard
                          program={program}
                          isSelected={false}
                          onSelect={() => {}}
                        />
                      </motion.div>
                    );
                  })}
                </motion.div>
              </>
            )}
          </div>
        </section>

        <section id="yoga-schedule" className="yoga-schedule-section">
          <div className="yoga-container">
            <div className="yoga-section-header text-center">
              <h2 className="yoga-section-heading">Weekly Class Timetable</h2>
              <p className="yoga-section-desc">
                Filter by day and preferred format to find the session that fits your rhythm.
              </p>
            </div>

            <div className="yoga-schedule-controls">
              <div className="yoga-day-tabs" role="tablist" aria-label="Days of week">
                {DAYS_OF_WEEK.map(({ key, label }) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={activeDay === key}
                    className={`yoga-day-tab ${activeDay === key ? 'is-active' : ''}`}
                    onClick={() => setSelectedDay(key)}
                  >
                    <span className="yoga-day-short">{label}</span>
                    <span className="yoga-day-count">{dayCounts[key] || 0}</span>
                  </button>
                ))}
              </div>

              <div className="yoga-format-filter" role="group" aria-label="Session format">
                <button
                  type="button"
                  className={`yoga-format-btn ${activeFormat === 'all' ? 'is-active' : ''}`}
                  onClick={() => setSelectedFormat('all')}
                >
                  All Formats ({formatCounts.all})
                </button>
                <button
                  type="button"
                  className={`yoga-format-btn ${activeFormat === 'offline' ? 'is-active' : ''}`}
                  onClick={() => setSelectedFormat('offline')}
                >
                  <MapPin size={12} />
                  <span>Offline ({formatCounts.offline})</span>
                </button>
                <button
                  type="button"
                  className={`yoga-format-btn ${activeFormat === 'online' ? 'is-active' : ''}`}
                  onClick={() => setSelectedFormat('online')}
                >
                  <Video size={12} />
                  <span>Live Online ({formatCounts.online})</span>
                </button>
              </div>
            </div>

            {isLoading ? (
              <div className="yoga-classes-grid" role="status" aria-label="Loading timetable">
                <YogaTimetableCardSkeleton />
              </div>
            ) : filteredSessions.length === 0 ? (
              <div className="yoga-schedule-empty">
                <div className="yoga-schedule-empty-icon">
                  <Inbox size={26} />
                </div>
                <h4>No Scheduled Sessions on {activeDay}</h4>
                <p>
                  No classes scheduled for {activeDay} in this format. Try selecting another day or contact our desk for private sessions.
                </p>
                <a
                  href={CLINIC_CONTACT.getWhatsappUrl(`Hello, I would like to enquire about yoga sessions available on ${activeDay}.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="yoga-empty-whatsapp-btn"
                >
                  <MessageCircle size={15} />
                  <span>Enquire for {activeDay} Sessions</span>
                </a>
              </div>
            ) : (
              <div className="yoga-classes-grid">
                {filteredSessions.map((session) => {
                  const sessionWhatsappUrl = CLINIC_CONTACT.getWhatsappUrl(
                    `Hello Jeevayurniketan | Yogaathma, I would like to book a spot for "${session.title}" on ${activeDay} (${session.time}).`
                  );

                  return (
                    <article key={session.id} className="yoga-timetable-card">
                      <div className="yoga-timetable-card__header">
                        <div className="yoga-time-chip">
                          <Clock size={13} />
                          <span>{session.time}</span>
                        </div>
                        <span className={`yoga-format-chip yoga-format-chip--${session.format}`}>
                          {session.format === 'online' ? <Video size={11} /> : <MapPin size={11} />}
                          <span>{session.format === 'online' ? 'Live Online' : 'Offline'}</span>
                        </span>
                      </div>

                      <h3 className="yoga-timetable-card__title">{session.title}</h3>
                      <p className="yoga-timetable-card__desc">{session.description}</p>

                      <div className="yoga-timetable-card__meta">
                        {session.instructor && (
                          <div className="yoga-meta-item">
                            <User size={13} />
                            <span>{session.instructor}</span>
                          </div>
                        )}
                        <div className="yoga-meta-item">
                          <Award size={13} />
                          <span>Level: {session.level}</span>
                        </div>
                      </div>

                      <div className="yoga-timetable-card__footer">
                        <span className="yoga-price-label">
                          {session.price || 'Included in Membership'}
                        </span>
                        <a
                          href={sessionWhatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="yoga-btn-book-class"
                        >
                          <MessageCircle size={14} />
                          <span>Reserve Spot</span>
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        <YogaBookingCard />
      </main>

      <Footer />
    </div>
  );
});

YogaSchedulePage.displayName = 'YogaSchedulePage';
