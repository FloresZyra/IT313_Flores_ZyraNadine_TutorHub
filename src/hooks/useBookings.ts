import { useQuery } from '@tanstack/react-query';
import { fetchBookings } from '@/services/bookingsApi';

export function useBookings() {
  return useQuery({
    queryKey: ['bookings'],
    queryFn: fetchBookings,
    staleTime: 1000 * 60,
  });
}
