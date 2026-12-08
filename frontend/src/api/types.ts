import type { AppointmentStatus } from "../components/ui/StatusBadge";

export type Role = "OWNER" | "STAFF";

export type Business = { id: string; name: string; slug: string; role: Role };

export type BusinessDetail = {
  id: string;
  name: string;
  slug: string;
  timezone: string;
};

export type Member = {
  id: string;
  role: Role;
  user: {
    id: string;
    name: string;
    email: string;
  };
};

export type Appointment = {
  id: string;
  memberId: string;
  serviceId: string;
  startsAt: string;
  endsAt: string;
  status: AppointmentStatus;
  priceCents: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string | null;
  notes: string | null;
  serviceName: string;
  memberName: string;
  localDate: string;
  localStart: string;
  localEnd: string;
};

export type Service = {
  id: string;
  name: string;
  description: string | null;
  durationMinutes: number;
  priceCents: number;
  depositCents: number;
  isActive: Boolean;
};

export type WorkingHour = {
  dayOfWeek: number;
  start: string;
  end: string;
};

export type TimeOff = {
  id: string;
  startDate: string;
  endDate: string;
  reason: string | null;
};

export type TimeOffConflict = {
  id: string;
  startsAt: string;
  endsAt: string;
  customerName: string;
  customerEmail: string;
};
