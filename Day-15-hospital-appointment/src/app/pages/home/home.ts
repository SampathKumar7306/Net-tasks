import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

interface Stat {
  value: string;
  label: string;
}

interface Service {
  code: string;
  name: string;
  description: string;
}

interface Reason {
  title: string;
  description: string;
}

@Component({
  selector: 'app-home',
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  private readonly router = inject(Router);

  readonly hospitalName = 'City Care Hospital';
  readonly tagline = 'Compassionate care. Advanced medicine. Always within reach.';
  readonly description =
    'City Care Hospital is a 500-bed multi-speciality hospital offering complete preventive, diagnostic, surgical and emergency services under one roof. Our specialists combine modern technology with a patient-first approach so every family receives care they can trust.';
  readonly phone = '+91 98765 43210';
  readonly email = 'care@citycarehospital.example';

  /** Bound to the hero image with property binding: [src] and [alt]. */
  readonly hospitalImage = 'images/hospital.svg';
  readonly hospitalImageAlt =
    'Illustration of the City Care Hospital building with its red cross sign, emergency entrance and an ambulance';

  readonly stats: readonly Stat[] = [
    { value: '25+', label: 'Years of Service' },
    { value: '120+', label: 'Specialist Doctors' },
    { value: '500+', label: 'Inpatient Beds' },
    { value: '50k+', label: 'Patients Treated' },
  ];

  readonly services: readonly Service[] = [
    {
      code: 'GM',
      name: 'General Medicine',
      description: 'Preventive health checks, chronic disease management and everyday care for all age groups.',
    },
    {
      code: 'CD',
      name: 'Cardiology',
      description: 'Complete heart care including ECG, echocardiography, angiography and post-operative follow-up.',
    },
    {
      code: 'DR',
      name: 'Dermatology',
      description: 'Treatment for skin, hair and nail conditions with medical and cosmetic dermatology services.',
    },
    {
      code: 'OR',
      name: 'Orthopedics',
      description: 'Joint replacement, sports injury care, fracture management and structured physiotherapy.',
    },
    {
      code: 'NE',
      name: 'Neurology',
      description: 'Diagnosis and treatment for headaches, stroke, epilepsy, movement disorders and nerve care.',
    },
    {
      code: '24',
      name: 'Emergency & Critical Care',
      description: 'Round-the-clock emergency response with ICU beds, ambulance service and trauma specialists.',
    },
  ];

  readonly whyChooseUs: readonly Reason[] = [
    {
      title: 'Experienced Specialists',
      description: '120+ consultants across 20 specialities, supported by trained nursing teams.',
    },
    {
      title: '24/7 Emergency Care',
      description: 'Fully equipped trauma unit and ambulance service available every day of the year.',
    },
    {
      title: 'Modern Diagnostics',
      description: 'In-house imaging and laboratory services with digital reports on your phone.',
    },
    {
      title: 'Transparent Billing',
      description: 'Clear estimates before treatment and cashless support with major insurers.',
    },
  ];

  /** Event binding target for the "Book Appointment" buttons. */
  goToAppointments(): void {
    void this.router.navigate(['/appointments']);
  }
}
