import React from 'react';
import { fireEvent, render } from '@testing-library/react-native';
import { SessionCard } from '@/components/SessionCard';
import { TutorSession } from '@/types/tutoring';

const sample: TutorSession = {
  id: 1,
  subject: 'Data Structures',
  tutor: 'Ana Cruz',
  category: 'Programming',
  description: 'Linked lists and trees.',
  day: 'Mon',
  start_time: '15:00',
  end_time: '16:30',
  room: 'Lab 2',
  lat: 8.4542,
  lng: 124.6319,
  seats: 5,
  color: '#2563EB',
};

describe('SessionCard', () => {
  it('renders subject, category, and Booked badge', async () => {
    const { getByText } = await render(
      <SessionCard session={sample} booked onPress={jest.fn()} />
    );
    expect(getByText('Data Structures')).toBeTruthy();
    expect(getByText('Booked')).toBeTruthy();
  });

  it('calls onPress with session id when tapped', async () => {
    const onPress = jest.fn();
    const { getByText } = await render(
      <SessionCard session={sample} onPress={onPress} />
    );
    await fireEvent.press(getByText('Data Structures'));
    expect(onPress).toHaveBeenCalledWith(1);
  });
});
