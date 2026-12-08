import React from 'react';
import { Clock, MessageCircle, MapPin, Video, Check } from 'lucide-react';
import type { YogaProgram } from '../../data/yogaathmaData';
import { CLINIC_CONTACT } from '@/shared/config/clinicContact';

export interface YogaProgramDetailsCardProps {
  program: YogaProgram;
  programs: YogaProgram[];
  onSelectProgram: (program: YogaProgram) => void;
}

export const YogaProgramDetailsCard: React.FC<YogaProgramDetailsCardProps> = React.memo(({
  program,
  programs,
  onSelectProgram,
}) => {
  const whatsappUrl = CLINIC_CONTACT.getWhatsappUrl(
    `Hello Jeevayurniketan | Yogaathma, I would like to book or enquire about the "${program.title}" program.`
  );

  const hasTag = Boolean(program.categoryTag?.trim());
  const hasFormat = Boolean(program.format?.trim());
  const hasDuration = Boolean(program.duration?.trim());
  const hasTagline = Boolean(program.tagline?.trim());
  const hasDescription = Boolean(program.description?.trim());
  const hasHighlights = Boolean(program.idealFor && program.idealFor.length > 0);
  const hasFocus = Boolean(program.focus?.trim());
  const isOnline = program.format ? program.format.toLowerCase().includes('online') : false;

  return (
    <article className="yoga-details-card" id="yoga-program-details">
      {(hasTag || hasFormat || hasDuration) && (
        <div className="yoga-details-card__top">
          <div className="yoga-details-card__badges">
            {hasTag && <span className="yoga-details-card__tag">{program.categoryTag}</span>}
            {hasFormat && (
              <span className="yoga-details-card__format">
                {isOnline ? <Video size={12} /> : <MapPin size={12} />}
                <span>{program.format}</span>
              </span>
            )}
            {hasDuration && (
              <span className="yoga-details-card__duration">
                <Clock size={12} />
                <span>{program.duration}</span>
              </span>
            )}
          </div>
        </div>
      )}

      <div className="yoga-details-card__main">
        <h2 className="yoga-details-card__title">{program.title}</h2>
        {hasTagline && <p className="yoga-details-card__tagline">{program.tagline}</p>}
        {hasDescription && <p className="yoga-details-card__desc">{program.description}</p>}

        {hasHighlights && (
          <div className="yoga-details-card__highlights">
            <h3 className="yoga-details-card__highlights-title">
              {program.idealForTitle || 'Program Highlights:'}
            </h3>
            <ul className="yoga-details-card__highlights-list">
              {program.idealFor!.map((item, i) => (
                <li key={i} className="yoga-details-highlight-item">
                  <Check size={15} className="yoga-highlight-check" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {hasFocus && (
          <div className="yoga-details-card__focus-box">
            <span className="yoga-focus-label">Program Focus:</span>
            <p className="yoga-focus-text">{program.focus}</p>
          </div>
        )}

        <div className="yoga-details-card__actions">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="yoga-details-card__whatsapp-btn"
          >
            <MessageCircle size={16} />
            <span>Reserve on WhatsApp</span>
          </a>

          <a href="#yoga-schedule" className="yoga-details-card__timetable-btn">
            <span>View Weekly Timetable</span>
          </a>
        </div>
      </div>

      {programs.length > 1 && (
        <div className="yoga-details-card__tabs">
          <span className="yoga-tabs-label">Switch Program:</span>
          <div className="yoga-tabs-scroll">
            {programs.map((item) => {
              const isActive = item.id === program.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`yoga-quick-tab ${isActive ? 'is-active' : ''}`}
                  onClick={() => onSelectProgram(item)}
                >
                  {item.title}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </article>
  );
});

YogaProgramDetailsCard.displayName = 'YogaProgramDetailsCard';
