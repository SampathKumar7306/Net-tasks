/** Status of an appointment once it has been booked. */
export type AppointmentStatus = 'Confirmed' | 'Cancelled';

/** A confirmed or cancelled hospital appointment. */
export interface Appointment {
  id: number;
  patientName: string;
  email: string;
  phone: string;
  age: number;
  gender: string;
  department: string;
  doctorName: string;
  appointmentDate: string;
  appointmentTime: string;
  reason: string;
  status: AppointmentStatus;
}

/**
 * Data emitted by the appointment form. The parent component is responsible
 * for assigning the appointment id and initial status.
 */
export type AppointmentDraft = Omit<Appointment, 'id' | 'status'>;

/** Departments available for booking (static data). */
export const DEPARTMENTS: readonly string[] = [
  'General Medicine',
  'Cardiology',
  'Dermatology',
  'Orthopedics',
  'Neurology',
];

/** Doctors grouped by department (static data). */
export const DOCTORS_BY_DEPARTMENT: Record<string, string[]> = {
  'General Medicine': ['Dr. Meera Nair', 'Dr. Rajesh Kumar', 'Dr. Sneha Patil'],
  Cardiology: ['Dr. Arjun Mehta', 'Dr. Kavita Rao', 'Dr. Sameer Khan'],
  Dermatology: ['Dr. Nisha Verma', 'Dr. Rohan Iyer', 'Dr. Ananya Singh'],
  Orthopedics: ['Dr. Vikram Deshmukh', 'Dr. Harish Gupta', 'Dr. Devika Joshi'],
  Neurology: ['Dr. Priya Menon', 'Dr. Karthik Subramanian', 'Dr. Neha Kapoor'],
};
