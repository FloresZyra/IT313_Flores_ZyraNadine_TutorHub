import { supabase } from './supabase';
import { Booking } from '@/types/tutoring';

export async function fetchBookings(): Promise<Booking[]> {
  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return data as Booking[];
}

export async function createBooking(input: {
  session_id: number;
  student_id: string;
  topic: string;
}): Promise<Booking> {
  const { data, error } = await supabase
    .from('bookings')
    .insert(input)
    .select()
    .single();

  if (error) {
    if (error.code === '23505') {
      throw new Error('You have already booked this session.');
    }
    throw new Error('Could not save your booking. Please try again.');
  }
  return data as Booking;
}

export async function markCheckedIn(bookingId: number): Promise<void> {
  const { error } = await supabase
    .from('bookings')
    .update({ checked_in: true })
    .eq('id', bookingId);

  if (error) throw new Error('Could not check in. Please try again.');
}

export async function deleteBooking(bookingId: number): Promise<void> {
  const { error } = await supabase.from('bookings').delete().eq('id', bookingId);
  if (error) throw new Error('Could not cancel this booking.');
}
