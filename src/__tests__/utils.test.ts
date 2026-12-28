import { filterSessions } from '@/utils/filterSessions';
import { hasConflict } from '@/utils/hasConflict';
import { distanceM } from '@/utils/distance';
import { TutorSession } from '@/types/tutoring';

const mockSessions: TutorSession[] = [
  {
    id: 1,
    subject: 'Data Structures',
    tutor: 'Ana Cruz',
    category: 'Programming',
    description: 'Lists and trees',
    day: 'Mon',
    start_time: '15:00',
    end_time: '16:30',
    room: 'Lab 2',
    lat: 8.4542,
    lng: 124.6319,
    seats: 5,
    color: '#2563EB',
  },
  {
    id: 2,
    subject: 'Calculus 1',
    tutor: 'Miguel Santos',
    category: 'Math',
    description: 'Limits and derivatives',
    day: 'Mon',
    start_time: '15:30',
    end_time: '17:00',
    room: 'Room 201',
    lat: 8.4549,
    lng: 124.6325,
    seats: 8,
    color: '#7C3AED',
  },
  {
    id: 3,
    subject: 'Web Dev',
    tutor: 'Lea Ramos',
    category: 'Programming',
    description: 'HTML and CSS',
    day: 'Mon',
    start_time: '16:30',
    end_time: '18:00',
    room: 'Lab 1',
    lat: 8.4542,
    lng: 124.6319,
    seats: 6,
    color: '#089182',
  },
];

describe('filterSessions', () => {
  it('filters by subject ignoring case', () => {
    const res = filterSessions(mockSessions, 'calculus', 'All');
    expect(res).toHaveLength(1);
    expect(res[0].subject).toBe('Calculus 1');
  });

  it('filters by category and tutor together', () => {
    const res = filterSessions(mockSessions, 'ana', 'Programming');
    expect(res).toHaveLength(1);
    expect(res[0].id).toBe(1);
  });
});

describe('hasConflict', () => {
  it('detects overlapping sessions on same day', () => {
    const conflict = hasConflict(mockSessions[1], [mockSessions[0]]);
    expect(conflict?.id).toBe(1);
  });

  it('does not flag touching times as conflict', () => {
    const conflict = hasConflict(mockSessions[2], [mockSessions[0]]);
    expect(conflict).toBeNull();
  });

  it('returns null when booked list is empty', () => {
    expect(hasConflict(mockSessions[0], [])).toBeNull();
  });

  it('returns null for overlapping times on different days', () => {
    const tuesdaySession = { ...mockSessions[1], id: 4, day: 'Tue' as const };
    expect(hasConflict(tuesdaySession, [mockSessions[0]])).toBeNull();
  });
});

describe('distanceM', () => {
  it('returns 0 for identical coordinates', () => {
    expect(distanceM(8.4542, 124.6319, 8.4542, 124.6319)).toBeCloseTo(0);
  });

  it('returns reasonable distance between two nearby points', () => {
    const d = distanceM(8.4542, 124.6319, 8.4549, 124.6325);
    expect(d).toBeGreaterThan(50);
    expect(d).toBeLessThan(200);
  });
});