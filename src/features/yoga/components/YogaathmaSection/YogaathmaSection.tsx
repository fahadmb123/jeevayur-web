import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock, User } from 'lucide-react';
import { useYogaSchedule } from '../../hooks/useYogaSchedule';
import { DAYS_OF_WEEK, type YogaFormat } from '../../types/yoga.types';
import { ROUTES } from '@/shared/config/routes';
import { fadeUpVariants, staggerContainerVariants, standardViewport } from '@/shared/lib/animations';
import './YogaathmaSection.css';

export const YogaathmaSection: React.FC = React.memo(() => {
  const { sessions, isLoading } = useYogaSchedule();
  const [selectedDay, setSelectedDay] = useState<string>('All');
  const [selectedFormat, setSelectedFormat] = useState<YogaFormat | 'all'>('all');

  const visibleSessions = useMemo(() => {
    return sessions.filter((session) => {
      const matchDay =
        selectedDay === 'All' ||
        session.days.includes(selectedDay as (typeof DAYS_OF_WEEK)[number]) ||
        Boolean(session.scheduleItems?.some((item) => item.day === selectedDay));
      const matchFormat = selectedFormat === 'all' || session.format === selectedFormat;
      return matchDay && matchFormat;
    });
  }, [sessions, selectedDay, selectedFormat]);

  return (
    <section id="yoga" className="yogaathma-section">
      <div className="yogaathma-container">
        <motion.div
          className="yogaathma-header text-center"
          variants={staggerContainerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={standardViewport}
        >
          <motion.h2 className="yogaathma-title" variants={fadeUpVariants}>
            Weekly Yoga Schedule
          </motion.h2>
          <motion.p className="yogaathma-desc" variants={fadeUpVariants}>
            Live therapeutic yoga and pranayama sessions curated by our clinical desk.
          </motion.p>
        </motion.div>

        <div className="yoga-home-controls">
          <div className="yoga-home-days" role="tablist" aria-label="Filter yoga schedule by day">
            <button
              type="button"
              className={`yoga-home-day-btn ${selectedDay === 'All' ? 'is-active' : ''}`}
              onClick={() => setSelectedDay('All')}
            >
              All Days
            </button>
            {DAYS_OF_WEEK.map((day) => (
              <button
                key={day}
                type="button"
                className={`yoga-home-day-btn ${selectedDay === day ? 'is-active' : ''}`}
                onClick={() => setSelectedDay(day)}
              >
                {day.slice(0, 3)}
              </button>
            ))}
          </div>

          <div className="yoga-home-formats" role="group" aria-label="Filter yoga schedule by format">
            <button
              type="button"
              className={`yoga-home-format-btn ${selectedFormat === 'all' ? 'is-active' : ''}`}
              onClick={() => setSelectedFormat('all')}
            >
              All
            </button>
            <button
              type="button"
              className={`yoga-home-format-btn ${selectedFormat === 'offline' ? 'is-active' : ''}`}
              onClick={() => setSelectedFormat('offline')}
            >
              In-Shala
            </button>
            <button
              type="button"
              className={`yoga-home-format-btn ${selectedFormat === 'online' ? 'is-active' : ''}`}
              onClick={() => setSelectedFormat('online')}
            >
              Online
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="yoga-home-grid" role="status" aria-label="Loading yoga schedule">
            {[1, 2, 3].map((item) => (
              <div key={item} className="yoga-home-card yoga-home-card--skeleton" />
            ))}
          </div>
        ) : visibleSessions.length > 0 ? (
          <div className="yoga-home-grid">
            {visibleSessions.slice(0, 6).map((session) => {
              const displayDay =
                selectedDay !== 'All'
                  ? selectedDay
                  : session.days.slice(0, 2).map((d) => d.slice(0, 3)).join(', ') || 'Weekly';
              const displayTime =
                (selectedDay !== 'All'
                  ? session.scheduleItems?.find((item) => item.day === selectedDay)?.time
                  : session.scheduleItems?.[0]?.time) ||
                session.time ||
                'Flexible';

              return (
                <article key={session.id} className="yoga-home-card">
                  <div className="yoga-home-card__top">
                    <span className="yoga-home-card__day">{displayDay}</span>
                    <span className={`yoga-home-card__format yoga-home-card__format--${session.format}`}>
                      {session.format === 'online' ? 'Online' : 'In-Shala'}
                    </span>
                  </div>

                  <h3 className="yoga-home-card__title">{session.title}</h3>

                  <div className="yoga-home-card__meta">
                    <span className="yoga-home-card__meta-item">
                      <Clock size={14} />
                      <span>{displayTime} · {session.duration}</span>
                    </span>
                    <span className="yoga-home-card__meta-item">
                      <User size={14} />
                      <span>{session.instructor || 'Clinic Instructor'}</span>
                    </span>
                  </div>

                  <div className="yoga-home-card__footer">
                    <span className="yoga-home-card__level">{session.level || session.suitableFor}</span>
                    <Link to={ROUTES.YOGA} className="yoga-home-card__link">
                      <span>Details</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="yoga-home-empty">
            <p>No yoga sessions scheduled for this filter yet.</p>
          </div>
        )}

        <div className="yoga-home-footer">
          <Link to={ROUTES.YOGA} className="yoga-home-view-all">
            <span>View Full Yoga Schedule</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
});

YogaathmaSection.displayName = 'YogaathmaSection';
