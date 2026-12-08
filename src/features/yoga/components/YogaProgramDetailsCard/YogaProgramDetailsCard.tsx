import React from 'react';
import { MessageCircle } from 'lucide-react';
import type { YogaProgram } from '../../data/yogaathmaData';
import { BookAppointmentButton } from '@/shared/components/BookAppointmentButton';
import { CLINIC_CONTACT } from '@/shared/config/clinicContact';

export interface YogaProgramDetailsCardProps {
  program: YogaProgram;
  programs: YogaProgram[];
  onSelectProgram: (program: YogaProgram) => void;
}

export const YogaProgramDetailsCard: React.FC<YogaProgramDetailsCardProps> = React.memo(({
  program,
}) => {
  const whatsappUrl = CLINIC_CONTACT.getWhatsappUrl(
    `Hello Jeevayurniketan | Yogaathma, I would like to book or enquire about the "${program.title}" program.`
  );

  const hasDescription = Boolean(program.description?.trim());

  return (
    <article className="yoga-details-card" id="yoga-program-details">
      <div className="yoga-details-card__main">
        <h2 className="yoga-details-card__title">{program.title}</h2>
        {hasDescription && <p className="yoga-details-card__desc">{program.description}</p>}

        <div className="yoga-details-card__actions">
          <BookAppointmentButton
            label="Book Consultation"
            size="md"
            variant="primary"
          />
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="yoga-details-card__whatsapp-btn"
          >
            <MessageCircle size={16} />
            <span>Enquire on WhatsApp</span>
          </a>
        </div>
      </div>
    </article>
  );
});

YogaProgramDetailsCard.displayName = 'YogaProgramDetailsCard';
