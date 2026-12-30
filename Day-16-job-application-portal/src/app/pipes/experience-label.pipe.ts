import { Pipe, PipeTransform } from '@angular/core';
import { ProfessionalInformation } from '../models/application.model';

/**
 * experienceLabel (custom pipe, pure)
 * Formats professional information into a human readable experience summary.
 *
 * Usage:
 *   {{ app.professionalInformation | experienceLabel }}
 *   -> "Fresher"  |  "Experienced · 4 yrs · Notice: 30 Days"
 */
@Pipe({
  name: 'experienceLabel',
  standalone: true,
})
export class ExperienceLabelPipe implements PipeTransform {
  transform(professional: ProfessionalInformation | null | undefined): string {
    if (!professional || !professional.experienceType) {
      return 'Not specified';
    }

    if (professional.experienceType === 'Fresher') {
      return 'Fresher';
    }

    const years = professional.yearsOfExperience;
    const yearsLabel = years === null || years === undefined ? '—' : `${years} ${years === 1 ? 'yr' : 'yrs'}`;
    const notice = professional.noticePeriod ? `Notice: ${professional.noticePeriod}` : 'Notice: —';

    return `Experienced · ${yearsLabel} · ${notice}`;
  }
}
