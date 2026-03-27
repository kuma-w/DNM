import React from 'react';
import { Stack } from 'expo-router';
import { QueryClientProvider } from '@tanstack/react-query';
import { DatabaseProvider } from '@nozbe/watermelondb/react';
import { queryClient } from '../src/lib/queryClient';
import { database } from '../src/lib/database';
import { AuthGate } from '../src/components/AuthGate';

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <DatabaseProvider database={database}>
        <AuthGate>
          <Stack>
            <Stack.Screen name="(auth)" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen
              name="modal/add"
              options={{
                presentation: 'modal',
                headerShown: false,
              }}
            />
            <Stack.Screen
              name="modal/shopping-list"
              options={{
                presentation: 'modal',
                headerShown: false,
              }}
            />
          </Stack>
        </AuthGate>
      </DatabaseProvider>
    </QueryClientProvider>
  );
}
