import React from 'react';
import { Ico } from './icones';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { T } from './tema';

export const estilos = StyleSheet.create({
  pagina: { padding: 16, paddingBottom: 48 },
  card: { backgroundColor: T.card, borderRadius: 18, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: T.line },
  titulo: { fontSize: 24, fontWeight: '900', color: T.text, marginBottom: 8 },
  subtitulo: { fontSize: 17, fontWeight: '800', color: T.text, marginTop: 16, marginBottom: 8 },
  texto: { fontSize: 15, lineHeight: 22, color: T.text },
  nota: { fontSize: 13, color: T.sub, lineHeight: 19 },
  input: { borderWidth: 1, borderColor: T.line, borderRadius: 14, paddingVertical: 12, paddingHorizontal: 14, fontSize: 16, backgroundColor: T.elev, color: T.text, marginTop: 8 },
  inputMulti: { minHeight: 100, textAlignVertical: 'top' },
  botao: { backgroundColor: T.bl, borderRadius: 14, minHeight: 48, paddingVertical: 12, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center', marginTop: 10 },
  botaoTexto: { color: '#fff', fontWeight: '800', fontSize: 16 },
  botaoFraco: { backgroundColor: T.elev, borderWidth: 1, borderColor: T.line },
  botaoFracoTexto: { color: T.text },
  chip: { minHeight: 40, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 999, borderWidth: 1, borderColor: T.line, marginRight: 8, marginBottom: 8, backgroundColor: T.card },
  chipOn: { backgroundColor: T.bl, borderColor: T.bl },
  chipTexto: { color: T.text, fontWeight: '700' },
  chipTextoOn: { color: '#fff' },
  erro: { backgroundColor: '#3a1a22', color: '#ffb4b4', padding: 12, borderRadius: 12, marginTop: 10 },
  barra: { height: 10, backgroundColor: T.elev, borderRadius: 999, overflow: 'hidden', marginTop: 6 },
  barraCheia: { height: 10, backgroundColor: T.cy },
  linha: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});

export function Carregando() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: T.bg }}>
      <ActivityIndicator color={T.cy} size="large" />
    </View>
  );
}

export function Vazio({ icone, titulo, texto }: { icone: string; titulo: string; texto: string }) {
  return (
    <View style={{ alignItems: 'center', padding: 24 }}>
      <Ico n={icone} size={56} />
      <Text style={[estilos.texto, { fontWeight: '800', marginTop: 8, textAlign: 'center' }]}>{titulo}</Text>
      <Text style={[estilos.nota, { textAlign: 'center', marginTop: 4 }]}>{texto}</Text>
    </View>
  );
}

export function Botao({ texto, onPress, fraco, disabled }: { texto: string; onPress: () => void; fraco?: boolean; disabled?: boolean }) {
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button"
      style={({ pressed }) => [estilos.botao, fraco && estilos.botaoFraco, disabled && { opacity: 0.5 }, pressed && { opacity: 0.8 }]}>
      <Text style={[estilos.botaoTexto, fraco && estilos.botaoFracoTexto]}>{texto}</Text>
    </Pressable>
  );
}

export function Barra({ valor, total }: { valor: number; total: number }) {
  const pct = total ? Math.min(100, Math.round((valor / total) * 100)) : 0;
  return (
    <View>
      <View style={estilos.barra}><View style={[estilos.barraCheia, { width: (pct + '%') as any }]} /></View>
      <Text style={estilos.nota}>{valor}/{total} encontros</Text>
    </View>
  );
}

// Barras das últimas 8 semanas (dias ativos por semana, máximo 7)
export function Semanas({ dados }: { dados: number[] }) {
  const s = dados && dados.length === 8 ? dados : [0, 0, 0, 0, 0, 0, 0, 0];
  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: 60, gap: 6, marginTop: 8 }}>
        {s.map((v, i) => (
          <View key={i} style={{ flex: 1, height: 4 + Math.round((v / 7) * 56), backgroundColor: v ? T.cy : T.elev, borderRadius: 4 }} />
        ))}
      </View>
      <Text style={estilos.nota}>Dias ativos nas últimas 8 semanas (a barra da direita é a mais recente).</Text>
    </View>
  );
}
