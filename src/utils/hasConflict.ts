import { TutorSession } from '@/types/tutoring';

function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export function hasConflict(
  candidate: TutorSession,
  bookedSessions: TutorSession[]
): TutorSession | null {
  const cStart = toMinutes(candidate.start_time);
  const cEnd = toMinutes(candidate.end_time);

  for (const booked of bookedSessions) {
    if (booked.id === candidate.id) continue;
    if (booked.day !== candidate.day) continue;

    const bStart = toMinutes(booked.start_time);
    const bEnd = toMinutes(booked.end_time);

  
    if (cStart < bEnd && cEnd > bStart) {
      return booked;    
    }
  }
  return null;
}