import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { BLOCOS, ENC, linkVersiculo } from '../../src/content';
import { api } from '../../src/lib/api';
import { useSessao } from '../../src/lib/sessao';
import { Carregando } from '../../src/lib/ui';
import { T } from '../../src/lib/tema';

const VAZIO = () => ({
  bal: [false, false, false], txt: [false, false, false], perg: {} as Record<string, string>,
  dias: [false, false, false, false, false], reg: [['', '', '', ''], ['', '', '', ''], ['', '', '', ''], ['', '', '', ''], ['', '', '', '']],
  quiz: -1, comp: '', done: false,
});
const COLS = ['Data', 'O que percebi em Deus', 'O que pratiquei', 'Próximo passo'];

function Sec({ t }: { t: string }) {
  return (
    <View style={s.sec}>
      <Text style={s.secChev}>»</Text>
      <Text style={s.secTitulo}>{t}</Text>
    </View>
  );
}

export default function Encontro() {
  const { n: nStr } = useLocalSearchParams<{ n: string }>();
  const n = Number(nStr);
  const enc: any = ENC[n - 1];
  const router = useRouter();
  const { usuario } = useSessao();
  const [e, setE] = useState<any>(null);
  const [aprof, setAprof] = useState(false);
  const [regAberto, setRegAberto] = useState(false);
  const salvoEm = useRef<any>(null);
  const [status, setStatus] = useState('');

  useEffect(() => {
    if (!usuario) return;
    api.progressoDe(usuario.id).then(p => setE({ ...VAZIO(), ...(p[n] || {}) }));
  }, [usuario, n]);

  function mudar(parcial: any, agora = false) {
    setE((antes: any) => {
      const novo = { ...antes, ...parcial };
      clearTimeout(salvoEm.current);
      const gravar = () => api.salvarEncontro(n, novo)
        .then(() => setStatus('Salvo'))
        .catch(() => setStatus('Sem conexão. Não foi salvo; tente de novo quando voltar a internet.'));
      if (agora) gravar(); else salvoEm.current = setTimeout(gravar, 700);
      return novo;
    });
  }

  if (!enc) return null;
  if (!e) return <Carregando />;
  const cor = (BLOCOS as any)[n] ? (BLOCOS as any)[n][1] : T.cy;
  const bloco = (BLOCOS as any)[n] ? (BLOCOS as any)[n][0] : '';

  const abrirVersiculo = (ref: string, i: number) => {
    const novo = [...e.txt]; novo[i] = true;
    mudar({ txt: novo });
    Linking.openURL(linkVersiculo(ref));
  };

  return (
    <>
      <Stack.Screen options={{ title: 'Encontro ' + n }} />
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 50 }} keyboardShouldPersistTaps="handled">
        <View style={[s.pilula, { backgroundColor: cor }]}><Text style={s.pilulaTexto}>Encontro {n} · {bloco}</Text></View>
        <View style={s.capa}>
          <Text style={[s.capaNum, { color: cor }]}>{n}</Text>
          <View style={{ flex: 1 }}>
            <Text style={s.capaTitulo}>{enc.t}</Text>
            <Text style={s.capaSub}>{enc.s}</Text>
          </View>
        </View>

        <Sec t="Conversa" />
        <View style={s.card}>
          <Text style={s.negrito}>Balizas da conversa</Text>
          <Text style={s.dica}>Marque cada baliza quando a conversa passar por ela.</Text>
          {enc.bal.map((b: string, i: number) => (
            <Pressable key={i} onPress={() => { const novo = [...e.bal]; novo[i] = !novo[i]; mudar({ bal: novo }, true); }}
              style={[s.check, e.bal[i] && s.checkOn]}>
              <View style={[s.caixa, e.bal[i] && s.caixaOn]}>{e.bal[i] && <Text style={s.visto}>✓</Text>}</View>
              <Text style={[s.texto, { flex: 1 }]}>{b}</Text>
            </Pressable>
          ))}
          <View style={[s.abrir, { marginTop: 12 }]}>
            <Text style={s.negrito}>Para abrir a conversa:</Text>
            <Text style={s.italico}>{enc.abrir}</Text>
          </View>
        </View>

        <View style={s.card}>
          <Text style={s.negritoG}>Textos bíblicos da conversa</Text>
          <Text style={s.dica}>Toque em um texto para abrir a NVI no app YouVersion, no versículo indicado. Depois de ler em voz alta, o texto fica marcado.</Text>
          <View style={{ marginTop: 10 }}>
            {enc.txt.map((ref: string, i: number) => (
              <Pressable key={ref} onPress={() => abrirVersiculo(ref, i)} style={[s.verso, e.txt[i] && s.versoOn]}>
                <Text style={[s.versoTexto, e.txt[i] && { color: '#fff' }]}>{e.txt[i] ? '✓ ' : ''}{ref}  <Text style={{ fontSize: 12 }}>NVI ↗</Text></Text>
              </Pressable>
            ))}
          </View>
          <View style={s.obs}>
            <Text style={s.italico}><Text style={{ fontWeight: '800', fontStyle: 'normal' }}>Pergunta de observação: </Text>{enc.obs}</Text>
          </View>
        </View>

        <View style={s.espirito}>
          <Text style={s.espiritoT}>ESPÍRITO SANTO NESTE ENCONTRO</Text>
          <Text style={s.texto}>{enc.es}</Text>
        </View>

        <Sec t="Doutrina em diálogo" />
        <View style={s.nucleo}>
          <Text style={s.nucleoT}>NÚCLEO TEOLÓGICO</Text>
          <Text style={s.nucleoP}>{enc.nuc}</Text>
        </View>
        <View style={s.naz}>
          <Text style={s.nazT}>CONEXÃO COM A DOUTRINA NAZARENA</Text>
          <Text style={s.texto}>{enc.naz}</Text>
        </View>
        <Pressable onPress={() => setAprof(a => !a)} style={s.detalhe}>
          <Text style={s.detalheT}>{aprof ? '▼' : '▶'} Aprofundamento teológico</Text>
          {aprof && <Text style={[s.texto, { marginTop: 10 }]}>{enc.aprof}</Text>}
        </Pressable>

        <Sec t="Perguntas para a conversa" />
        <View style={s.card}>
          {enc.perg.map((p: string, i: number) => (
            <View key={i} style={{ marginBottom: 16 }}>
              <Text style={s.negritoG}>{i + 1}. {p}</Text>
              <TextInput style={s.area} multiline placeholder="Escreva sua resposta…" placeholderTextColor={T.sub}
                value={e.perg[i] || ''} onChangeText={v => mudar({ perg: { ...e.perg, [i]: v } })} />
            </View>
          ))}
        </View>

        <Sec t="Verifique o entendimento" />
        <View style={s.card}>
          <Text style={s.negritoG}>{enc.quiz[0]}</Text>
          {enc.quiz[1].map((o: string, i: number) => {
            const sel = e.quiz === i, certo = enc.quiz[2] === i;
            return (
              <Pressable key={i} onPress={() => mudar({ quiz: i }, true)}
                style={[s.check, sel && (certo ? s.quizOk : s.quizErro)]}>
                <View style={[s.radio, sel && { borderColor: certo ? T.ok : T.mar }]}>{sel && <View style={[s.radioPonto, { backgroundColor: certo ? T.ok : T.mar }]} />}</View>
                <Text style={[s.texto, { flex: 1 }]}>{o}</Text>
              </Pressable>
            );
          })}
          {e.quiz >= 0 && <Text style={[s.dica, { marginTop: 10 }]}>{enc.quiz[3]}</Text>}
        </View>

        <Sec t="Desafio da semana" />
        <View style={s.desafio}>
          <Text style={s.desafioT}>SEU DESAFIO</Text>
          <Text style={s.desafioP}>{enc.des}</Text>
        </View>
        <View style={s.card}>
          <Text style={s.negritoG}>Dias praticados</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
            {e.dias.map((d: boolean, i: number) => (
              <Pressable key={i} onPress={() => { const dias = [...e.dias]; dias[i] = !dias[i]; mudar({ dias }, true); }} style={[s.dia, d && s.diaOn]}>
                <Text style={[s.diaT, d && { color: '#fff' }]}>Dia {i + 1}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={s.dica}>{e.dias.filter(Boolean).length}/5 dias</Text>
        </View>

        <Sec t="Registro do discípulo" />
        <Pressable onPress={() => setRegAberto(v => !v)} style={s.detalhe} accessibilityRole="button">
          <View style={s.titAcordeao}>
            <Text style={s.detalheT}>{regAberto ? '▼' : '▶'} {regAberto ? 'Recolher registro da semana' : 'Abrir registro da semana (5 dias)'}</Text>
          </View>
          <Text style={s.dica}>Visível só para você e para o seu discipulador.</Text>
        </Pressable>
        {regAberto && e.reg.map((linha: string[], i: number) => (
          <View key={i} style={s.card}>
            <Text style={s.negritoG}>Dia {i + 1}</Text>
            {COLS.map((rotulo, j) => (
              <View key={j} style={{ marginTop: 8 }}>
                <Text style={s.dica}>{rotulo}</Text>
                <TextInput style={s.campo} value={linha[j] || ''} placeholderTextColor={T.sub} onChangeText={v => {
                  const reg = e.reg.map((r: string[], ri: number) => ri === i ? r.map((c, cj) => cj === j ? v : c) : r);
                  mudar({ reg });
                }} />
              </View>
            ))}
          </View>
        ))}

        <Sec t="Mensagem de meio de semana" />
        <View style={s.card}>
          <Text style={s.italico}>“{enc.msg}”</Text>
        </View>

        <Sec t="Oração e compromisso" />
        <View style={s.card}>
          <Text style={s.negritoG}>Compromisso combinado</Text>
          <TextInput style={s.area} multiline placeholder="O que vocês combinaram para esta semana?" placeholderTextColor={T.sub}
            value={e.comp} onChangeText={v => mudar({ comp: v })} />
        </View>

        <Pressable onPress={() => mudar({ done: !e.done }, true)} style={[s.concluir, e.done && s.concluirOk]}>
          <Text style={[s.concluirT, e.done && { color: T.text }]}>{e.done ? '✓ Encontro concluído (desfazer)' : 'Marcar encontro como concluído'}</Text>
        </Pressable>
        {!!status && <Text style={[s.dica, { marginTop: 8, color: status.startsWith('Sem') ? T.mar : T.ok }]}>{status}</Text>}

        <View style={{ flexDirection: 'row', gap: 10, marginTop: 18 }}>
          <Pressable style={[s.fraco, { flex: 1 }]} onPress={() => router.replace('/')}><Text style={s.fracoT}>← Início</Text></Pressable>
          {n < 10 && <Pressable style={[s.fraco, { flex: 2 }]} onPress={() => router.replace('/encontro/' + (n + 1))}><Text style={s.fracoT} numberOfLines={1}>{(ENC[n] as any).t} →</Text></Pressable>}
        </View>
      </ScrollView>
    </>
  );
}

const s = StyleSheet.create({
  pilula: { alignSelf: 'flex-start', borderRadius: 99, paddingVertical: 4, paddingHorizontal: 14, marginBottom: 10 },
  pilulaTexto: { color: '#07111F', fontWeight: '900', fontSize: 12 },
  pilulaT: { color: '#07111F', fontWeight: '900', fontSize: 12 },
  capa: { backgroundColor: T.card, borderRadius: 20, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 14, borderWidth: 1, borderColor: T.line },
  capaNum: { fontSize: 56, fontWeight: '900' },
  capaTitulo: { color: T.text, fontSize: 22, fontWeight: '900' },
  capaSub: { color: T.sub, marginTop: 6, lineHeight: 20 },
  sec: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 26, marginBottom: 10 },
  secChev: { color: T.cy, fontSize: 26, fontWeight: '900', transform: [{ rotate: '-90deg' }], width: 22, textAlign: 'center' },
  secTitulo: { color: T.text, fontSize: 19, fontWeight: '900', flex: 1 },
  card: { backgroundColor: T.card, borderRadius: 18, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: T.line },
  texto: { fontSize: 15, lineHeight: 23, color: T.text },
  negrito: { fontWeight: '800', color: T.text, fontSize: 15 },
  negritoG: { fontWeight: '800', color: T.text, fontSize: 16, lineHeight: 23 },
  dica: { fontSize: 13, color: T.sub, lineHeight: 19, marginTop: 4 },
  italico: { fontStyle: 'italic', fontSize: 15, lineHeight: 23, color: T.text, marginTop: 4 },
  check: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, minHeight: 52, borderRadius: 14, borderWidth: 1, borderColor: T.line, backgroundColor: T.elev, marginTop: 8 },
  checkOn: { backgroundColor: '#0E3550', borderColor: T.cy },
  caixa: { width: 24, height: 24, borderRadius: 7, borderWidth: 2, borderColor: T.sub, alignItems: 'center', justifyContent: 'center' },
  caixaOn: { backgroundColor: T.cy, borderColor: T.cy },
  visto: { color: '#07111F', fontWeight: '900', fontSize: 14 },
  radio: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: T.sub, alignItems: 'center', justifyContent: 'center' },
  radioPonto: { width: 12, height: 12, borderRadius: 6 },
  quizOk: { backgroundColor: '#0F3A2A', borderColor: T.ok },
  quizErro: { backgroundColor: '#3A1A22', borderColor: T.mar },
  abrir: { backgroundColor: T.elev, borderLeftWidth: 4, borderLeftColor: T.cy, borderRadius: 12, padding: 14, marginTop: 14 },
  verso: { backgroundColor: T.cy, borderRadius: 99, minHeight: 44, justifyContent: 'center', paddingHorizontal: 18, alignSelf: 'flex-start', marginBottom: 8 },
  versoOn: { backgroundColor: T.elev, borderWidth: 1, borderColor: T.cy },
  versoTexto: { color: '#07111F', fontWeight: '900', fontSize: 15 },
  versoT: { color: '#07111F', fontWeight: '900', fontSize: 15 },
  obs: { backgroundColor: '#0E2A55', borderLeftWidth: 4, borderLeftColor: T.bl, borderRadius: 12, padding: 14, marginTop: 8 },
  espirito: { backgroundColor: '#2A1A12', borderWidth: 1, borderColor: '#5A2E14', borderLeftWidth: 6, borderLeftColor: T.or, borderRadius: 18, padding: 16, marginBottom: 12 },
  espiritoT: { color: T.or, fontWeight: '900', fontSize: 14, marginBottom: 6, letterSpacing: 0.3 },
  nucleo: { backgroundColor: T.elev, borderLeftWidth: 6, borderLeftColor: T.cy, borderRadius: 18, padding: 18, marginBottom: 12 },
  nucleoT: { color: T.cy, fontWeight: '900', fontSize: 14, marginBottom: 8 },
  nucleoP: { color: T.text, fontSize: 17, fontWeight: '600', lineHeight: 26 },
  naz: { backgroundColor: '#2A1620', borderLeftWidth: 6, borderLeftColor: T.mar, borderRadius: 18, padding: 18, marginBottom: 12 },
  nazT: { color: T.mar, fontWeight: '900', fontSize: 14, marginBottom: 6 },
  detalhe: { backgroundColor: T.card, borderWidth: 1, borderStyle: 'dashed', borderColor: T.line, borderRadius: 14, padding: 14, minHeight: 52, justifyContent: 'center', marginBottom: 12 },
  detalheT: { color: T.cy, fontWeight: '800', fontSize: 15 },
  area: { borderWidth: 1, borderColor: T.line, borderRadius: 14, padding: 14, minHeight: 110, textAlignVertical: 'top', fontSize: 16, lineHeight: 23, backgroundColor: T.elev, color: T.text, marginTop: 8 },
  campo: { borderWidth: 1, borderColor: T.line, borderRadius: 12, paddingVertical: 12, paddingHorizontal: 14, fontSize: 16, backgroundColor: T.elev, color: T.text, marginTop: 4, minHeight: 48 },
  desafio: { backgroundColor: T.bl, borderRadius: 18, padding: 20, marginBottom: 12 },
  desafioT: { color: '#CFE0FF', fontWeight: '900', fontSize: 14, marginBottom: 8 },
  desafioP: { color: '#fff', fontSize: 17, fontWeight: '600', lineHeight: 26 },
  dia: { minHeight: 46, justifyContent: 'center', paddingHorizontal: 18, borderRadius: 14, borderWidth: 2, borderColor: T.line, backgroundColor: T.elev },
  diaOn: { backgroundColor: T.bl, borderColor: T.bl },
  diaT: { fontWeight: '800', color: T.text },
  fraco: { backgroundColor: T.elev, borderWidth: 1, borderColor: T.line, borderRadius: 14, minHeight: 48, justifyContent: 'center', paddingHorizontal: 16, alignItems: 'center', marginTop: 10 },
  fracoT: { color: T.text, fontWeight: '700' },
  concluir: { backgroundColor: T.or, borderRadius: 16, minHeight: 56, justifyContent: 'center', alignItems: 'center', marginTop: 6 },
  concluirOk: { backgroundColor: T.elev, borderWidth: 1, borderColor: T.ok },
  concluirT: { color: '#fff', fontWeight: '900', fontSize: 16 },
  conduzir: { backgroundColor: '#0E2A55', borderLeftWidth: 6, borderLeftColor: T.bl, borderRadius: 18, padding: 18, marginBottom: 12 },
  conduzirT: { color: '#8FB4FF', fontWeight: '900', fontSize: 14 },
  dinamica: { backgroundColor: '#2A1A12', borderLeftWidth: 6, borderLeftColor: T.or, borderRadius: 18, padding: 18, marginBottom: 12 },
  dinamicaT: { color: T.or, fontWeight: '900', fontSize: 14 },
  tempo: { alignSelf: 'flex-start', backgroundColor: T.or, borderRadius: 99, paddingVertical: 3, paddingHorizontal: 12, marginTop: 8 },
  tempoT: { color: '#fff', fontWeight: '800', fontSize: 12 },
  vida: { backgroundColor: '#0C2A36', borderLeftWidth: 6, borderLeftColor: T.cy, borderRadius: 18, padding: 18, marginBottom: 12 },
  vidaT: { color: T.cy, fontWeight: '900', fontSize: 14, marginBottom: 6 },
  passo: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', marginTop: 12 },
  bola: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  bolaT: { color: '#fff', fontWeight: '900', fontSize: 13 },
  enviar: { backgroundColor: T.bl, borderRadius: 14, minHeight: 48, justifyContent: 'center', alignItems: 'center', marginTop: 12 },
  enviarT: { color: '#fff', fontWeight: '800' },
  titAcordeao: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
