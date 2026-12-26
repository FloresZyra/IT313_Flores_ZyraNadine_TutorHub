import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createBooking, deleteBooking, markCheckedIn } from '@/services/bookingsApi';

export function useBookSession() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createBooking,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['bookings'] }),
  });
}

export function useCancelBooking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteBooking,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['bookings'] }),
  });
}

export function useCheckIn() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: markCheckedIn,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['bookings'] }),
  });
}
