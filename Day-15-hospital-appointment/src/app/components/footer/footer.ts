import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  imports: [RouterLink],
  templateUrl: './footer.html',
  styleUrl: './footer.css',
})
export class Footer {
  readonly hospitalName = 'City Care Hospital';
  readonly currentYear = new Date().getFullYear();

  readonly contact = {
    address: '24 Health Avenue, Medical District, Pune, Maharashtra 411001',
    phone: '+91 98765 43210',
    emergency: '+91 98765 43211',
    email: 'care@citycarehospital.example',
    timings: 'OPD: Mon – Sat, 8:00 AM – 9:00 PM',
    emergencyTimings: 'Emergency: Open 24 hours, all days',
  };
}
