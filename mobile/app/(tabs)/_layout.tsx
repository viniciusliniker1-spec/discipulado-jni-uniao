import { Redirect, Tabs } from 'expo-router';
import React from 'react';
import { Text } from 'react-native';
import { useSessao } from '../../src/lib/sessao';
import { Carregando } from '../../src/lib/ui';
import { T } from '../../src/lib/tema';

const icone = (e: string) => ({ focused }: { focused: boolean }) => (
  <Text style={{ fontSize: 22, opacity: focused ? 1 : 0.55 }}>{e}</Text>
);

export default function TabsLayout() {
  const { carregando, usuario } = useSessao();
  if (carregando) return <Carregando />;
  if (!usuario) return <Redirect href="/login" />;
  if (usuario.pendente) return <Redirect href="/escolher" />;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: T.cy,
        tabBarInactiveTintColor: T.sub,
        tabBarStyle: { backgroundColor: '#0B1A2F', borderTopColor: T.line, height: 64, paddingBottom: 8, paddingTop: 6 },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '700' },
        sceneStyle: { backgroundColor: T.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Início', tabBarIcon: icone('🏠') }} />
      <Tabs.Screen name="jornada" options={{ title: 'Jornada', tabBarIcon: icone('🧭') }} />
      <Tabs.Screen name="comunidade" options={{ title: 'Comunidade', tabBarIcon: icone('👥') }} />
      <Tabs.Screen name="perfil" options={{ title: 'Perfil', tabBarIcon: icone('👤') }} />
    </Tabs>
  );
}
