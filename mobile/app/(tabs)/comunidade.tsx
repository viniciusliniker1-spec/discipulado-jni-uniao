import React from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Aparece } from '../../src/lib/anim';
import { T } from '../../src/lib/tema';
import { Ico } from '../../src/lib/icones';
import { estilos } from '../../src/lib/ui';

const BLOCOS = [
  { i: 'aviso', t: 'Comunicados', d: 'Avisos da liderança para a JNI União.' },
  { i: 'agenda', t: 'Programação', d: 'Encontros, cultos e acampamentos.' },
  { i: 'comunidade', t: 'Grupos', d: 'Células e grupos de discipulado.' },
  { i: 'camerafoto', t: 'Fotos dos eventos', d: 'Momentos reais da nossa comunhão.' },
];

// Área preparada para receber conteúdo da liderança; sem dados inventados.
export default function Comunidade() {
  return (
    <ScrollView style={{ backgroundColor: T.bg }} contentContainerStyle={[estilos.pagina, { paddingTop: 52 }]}>
      <Text style={s.marca}>COMUNIDADE</Text>
      <Aparece>
        <View style={s.hero}>
          <Text style={s.heroT}>Mais juntos.{'\n'}Mais fortes.</Text>
          <Text style={s.heroS}>Uma geração para Jesus</Text>
          <View style={s.faixa}><View style={{ flex: 1, backgroundColor: T.cy }} /><View style={{ flex: 1, backgroundColor: T.bl }} /><View style={{ flex: 1, backgroundColor: T.or }} /></View>
        </View>
      </Aparece>

      <Aparece atraso={100}>
        <Pressable onPress={() => Linking.openURL('https://www.instagram.com/jniuniaoofc')} style={s.insta} accessibilityRole="link">
          <Text style={{ fontSize: 26 }}>📸</Text>
          <View style={{ flex: 1 }}>
            <Text style={s.instaT}>Siga @jniuniaoofc</Text>
            <Text style={estilos.nota}>Publicações, fotos e novidades no Instagram</Text>
          </View>
          <Text style={{ color: T.sub, fontSize: 26 }}>›</Text>
        </Pressable>
      </Aparece>

      <Text style={s.secao}>Em breve no app</Text>
      {BLOCOS.map((b, i) => (
        <Aparece key={b.t} atraso={160 + i * 60}>
          <View style={s.bloco}>
            <View style={s.blocoIcone}><Ico n={b.i} size={30} /></View>
            <View style={{ flex: 1 }}>
              <Text style={s.blocoT}>{b.t}</Text>
              <Text style={estilos.nota}>{b.d}</Text>
            </View>
            <View style={s.breve}><Text style={s.breveT}>Em breve</Text></View>
          </View>
        </Aparece>
      ))}
      <Text style={[estilos.nota, { textAlign: 'center', marginTop: 8 }]}>A liderança vai publicar comunicados, programação e fotos reais aqui.</Text>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  marca: { color: T.cy, fontWeight: '900', letterSpacing: 2, fontSize: 12, marginBottom: 12 },
  hero: { backgroundColor: '#0E2A55', borderRadius: 22, padding: 22, borderWidth: 1, borderColor: T.line, overflow: 'hidden' },
  heroT: { color: T.text, fontSize: 30, fontWeight: '900', lineHeight: 36 },
  heroS: { color: T.or, fontWeight: '800', fontSize: 15, marginTop: 8 },
  faixa: { flexDirection: 'row', height: 4, width: 110, borderRadius: 2, overflow: 'hidden', marginTop: 16 },
  insta: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: T.card, borderRadius: 16, borderWidth: 1, borderColor: T.line, padding: 14, marginTop: 12, minHeight: 64 },
  instaT: { color: T.text, fontWeight: '800', fontSize: 16 },
  secao: { color: T.text, fontWeight: '900', fontSize: 17, marginTop: 22, marginBottom: 12 },
  bloco: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: T.card, borderRadius: 16, borderWidth: 1, borderColor: T.line, padding: 14, marginBottom: 10 },
  blocoIcone: { width: 44, height: 44, borderRadius: 12, backgroundColor: T.elev, alignItems: 'center', justifyContent: 'center' },
  blocoT: { color: T.text, fontWeight: '800', fontSize: 15 },
  breve: { backgroundColor: T.elev, borderRadius: 99, paddingVertical: 3, paddingHorizontal: 10 },
  breveT: { color: T.sub, fontWeight: '800', fontSize: 11 },
});
