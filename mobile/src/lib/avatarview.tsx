import React from 'react';
import { Image, Text, View } from 'react-native';
import { T } from './tema';

export function AvatarView({ nome, uri, tamanho = 56 }: { nome: string; uri?: string | null; tamanho?: number }) {
  const ini = (nome || '?').trim().split(/\s+/).slice(0, 2).map(p => p[0]).join('').toUpperCase();
  const base = { width: tamanho, height: tamanho, borderRadius: tamanho / 2, borderWidth: 2, borderColor: T.cy } as const;
  if (uri) return <Image source={{ uri }} style={base} />;
  return (
    <View style={[base, { backgroundColor: T.elev, alignItems: 'center', justifyContent: 'center' }]}>
      <Text style={{ color: T.cy, fontWeight: '900', fontSize: tamanho * 0.36 }}>{ini}</Text>
    </View>
  );
}
