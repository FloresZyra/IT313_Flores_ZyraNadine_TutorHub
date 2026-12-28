import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SessionsScreen } from '@/screens/SessionsScreen';
import * as sessionsApi from '@/services/sessionsApi';
import * as bookingsApi from '@/services/bookingsApi';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);
jest.mock('@/services/sessionsApi', () => ({
  fetchSessions: jest.fn(),
}));
jest.mock('@/services/bookingsApi', () => ({
  fetchBookings: jest.fn(),
}));

const mockNavigation = { navigate: jest.fn() } as unknown as Parameters<
  typeof SessionsScreen
>[0]['navigation'];
const mockRoute = {} as unknown as Parameters<
  typeof SessionsScreen
>[0]['route'];

function renderWithQuery(ui: React.ReactElement) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });
  return render(
    <QueryClientProvider client={client}>{ui}</QueryClientProvider>
  );
}

jest.setTimeout(15000);
describe('SessionsScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (bookingsApi.fetchBookings as jest.Mock).mockResolvedValue([]);
  });

  it('shows sessions returned by the mocked service', async () => {
    (sessionsApi.fetchSessions as jest.Mock).mockResolvedValue([
      {
        id: 1,
        subject: 'Data Structures',
        tutor: 'Ana Cruz, BSIT 4',
        category: 'Programming',
        description: 'Linked lists and trees.',
        day: 'Mon',
        start_time: '15:00',
        end_time: '16:30',
        room: 'ICT Building, Lab 2',
        lat: 8.4542,
        lng: 124.6319,
        seats: 5,
        color: '#2563EB',
      },
    ]);

    const { getByText } = await renderWithQuery(
      <SessionsScreen navigation={mockNavigation} route={mockRoute} />
    );

    await waitFor(() => {
      expect(getByText('Data Structures')).toBeTruthy();
    });
  });

  it('shows the error view when the mocked service fails', async () => {
    (sessionsApi.fetchSessions as jest.Mock).mockRejectedValue(
      new Error('Network error')
    );

    const { getByText } = await renderWithQuery(
      <SessionsScreen navigation={mockNavigation} route={mockRoute} />
    );

    await waitFor(() => {
      expect(getByText('Something went wrong')).toBeTruthy();
      expect(getByText('Network error')).toBeTruthy();
    });
  });
});
