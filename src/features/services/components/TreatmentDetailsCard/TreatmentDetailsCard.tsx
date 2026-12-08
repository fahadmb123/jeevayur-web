import React from 'react';
import { MessageCircle } from 'lucide-react';
import type { AyurvedaService } from '../../types';
import { BookAppointmentButton } from '@/shared/components/BookAppointmentButton';
import { CLINIC_CONTACT } from '@/shared/config/clinicContact';

export interface TreatmentDetailsCardProps {
  service: AyurvedaService;
  services: AyurvedaService[];
  onSelectService: (service: AyurvedaService) => void;
}

export const TreatmentDetailsCard: React.FC<TreatmentDetailsCardProps> = React.memo(({
  service,
}) => {
  const whatsappUrl = CLINIC_CONTACT.getWhatsappUrl(
    `Hello Dr. Ahalya / Jeevayurniketan, I would like to enquire about Ayurvedic treatment for: ${service.title}.`
  );

  const hasDescription = Boolean(service.description?.trim());

  return (
    <article className="treatment-details-card" id="treatment-details">
      <div className="treatment-details-card__main">
        <div className="treatment-details-card__body">
          <h2 className="treatment-details-card__title">{service.title}</h2>
          {hasDescription && (
            <p className="treatment-details-card__desc">{service.description}</p>
          )}

          <div className="treatment-details-card__actions">
            <BookAppointmentButton
              label="Book Consultation"
              size="md"
              variant="primary"
            />
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="treatment-details-card__whatsapp-btn"
            >
              <MessageCircle size={16} />
              <span>Enquire on WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </article>
  );
});

TreatmentDetailsCard.displayName = 'TreatmentDetailsCard';
