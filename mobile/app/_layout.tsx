import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SessaoProvider } from '../src/lib/sessao';
import { T } from '../src/lib/tema';

export default function Layout() {
  return (
    <SessaoProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: '#0B1A2F' },
          headerTintColor: T.text,
          headerTitleStyle: { fontWeight: '800' },
          contentStyle: { backgroundColor: T.bg },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ headerShown: false }} />
      </Stack>
    </SessaoProvider>
  );
}
