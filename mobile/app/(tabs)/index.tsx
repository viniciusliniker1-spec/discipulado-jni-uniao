import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { ENC, BLOCOS } from '../../src/content';
import { api, Perfil } from '../../src/lib/api';
import { Aparece, BarraAnimada, Pulso } from '../../src/lib/anim';
import { lerAvatar } from '../../src/lib/avatar';
import { AvatarView } from '../../src/lib/avatarview';
import { useSessao } from '../../src/lib/sessao';
import { T } from '../../src/lib/tema';
import { Ico } from '../../src/lib/icones';
import { Barra, Botao, Carregando, Semanas, Vazio, estilos } from '../../src/lib/ui';

const NOMES_MODO: Record<string, string> = { aluno: 'Discípulo', discipulador: 'Discipulador', admin: 'Admin' };
const ETAPAS = [
  { t: 'Conhecendo Jesus', de: 1, ate: 3, c: T.cy },
  { t: 'Caminhando com Jesus', de: 4, ate: 7, c: T.bl },
  { t: 'Vivendo como Jesus', de: 8, ate: 10, c: T.or },
];

function Seletor() {
  const { modos, modoAtual, setModo } = useSessao();
  if (modos.length < 2) return null;
  return (
    <View style={s.seletor}>
      {modos.map(m => (
        <Pressable key={m} onPress={() => setModo(m)} style={[s.seg, modoAtual === m && s.segOn]} accessibilityRole="button">
          <Text numberOfLines={1} adjustsFontSizeToFit style={[s.segT, modoAtual === m && { color: '#fff' }]}>{NOMES_MODO[m]}</Text>
        </Pressable>
      ))}
    </View>
  );
}

function Avisos() {
  const [lista, setLista] = useState<{ id: number; texto: string }[]>([]);
  const carregar = useCallback(() => { api.avisos().then(setLista).catch(() => setLista([])); }, []);
  useEffect(() => { carregar(); }, [carregar]);
  if (!lista.length) return null;
  return (
    <View style={{ marginBottom: 6 }}>
      {lista.map(a => (
        <View key={a.id} style={[estilos.card, { borderColor: T.or }]}>
          <Text style={[estilos.nota, { color: T.or, fontWeight: '800' }]}>AVISO</Text>
          <Text style={estilos.texto}>{a.texto}</Text>
          <Botao fraco texto="Entendi" onPress={async () => { await api.marcarAvisoLido(a.id); carregar(); }} />
        </View>
      ))}
    </View>
  );
}

function Topo({ titulo, sub }: { titulo: string; sub: string }) {
  const { usuario } = useSessao();
  const router = useRouter();
  const [foto, setFoto] = useState<string | null>(null);
  useFocusEffect(useCallback(() => { if (usuario) lerAvatar(usuario.id).then(setFoto); }, [usuario]));
  return (
    <View style={s.topo}>
      <View style={{ flex: 1, paddingRight: 12 }}>
        <Text style={s.marca}>JNI UNIÃO</Text>
        <Text style={s.ola}>{titulo}</Text>
        <Text style={estilos.nota}>{sub}</Text>
      </View>
      <Pressable onPress={() => router.push('/perfil')} accessibilityLabel="Abrir perfil" hitSlop={8}>
        <AvatarView nome={usuario ? usuario.nome : ''} uri={foto} tamanho={58} />
      </Pressable>
    </View>
  );
}

function HomeAluno() {
  const { discipulador, usuario } = useSessao();
  const router = useRouter();
  const [prog, setProg] = useState<Record<number, any> | null>(null);
  useFocusEffect(useCallback(() => {
    if (usuario) api.progressoDe(usuario.id).then(setProg).catch(() => setProg({}));
  }, [usuario]));
  if (!prog) return <Carregando />;

  const feitos = ENC.filter((e: any) => prog[e.n] && prog[e.n].done).length;
  const atual: any = ENC.find((e: any) => !(prog[e.n] && prog[e.n].done));
  const proximo: any = atual ? ENC.find((e: any) => e.n > atual.n) : null;
  const primeiro = usuario ? usuario.nome.split(' ')[0] : '';
  const emAndamento = atual && prog[atual.n] && (prog[atual.n].dias || []).some(Boolean);

  return (
    <>
      <Aparece><Topo titulo={'Olá, ' + primeiro + '!'} sub="Que bom ter você aqui." /></Aparece>

      <Aparece atraso={80}>
        <View style={s.jornada}>
          <View style={estilos.linha}>
            <Text style={s.cardT}>Sua jornada</Text>
            <Text style={[s.cardT, { color: T.cy }]}>{feitos} de 10</Text>
          </View>
          <View style={{ marginTop: 10 }}><BarraAnimada pct={feitos * 10} cor={T.cy} fundo={T.elev} /></View>
          <View style={s.etapas}>
            {ETAPAS.map(e => {
              const n = ENC.filter((x: any) => x.n >= e.de && x.n <= e.ate && prog[x.n] && prog[x.n].done).length;
              const tot = e.ate - e.de + 1;
              return (
                <View key={e.t} style={s.etapa}>
                  <View style={[s.etapaBola, { borderColor: e.c, backgroundColor: n === tot ? e.c : 'transparent' }]}>
                    <Text style={[s.etapaN, { color: n === tot ? '#fff' : e.c }]}>{n}/{tot}</Text>
                  </View>
                  <Text style={s.etapaT} numberOfLines={2}>{e.t}</Text>
                </View>
              );
            })}
          </View>
        </View>
      </Aparece>

      <Aparece atraso={160}>
        {atual ? (
          <Pulso>
            <Pressable onPress={() => router.push('/encontro/' + atual.n)} style={s.cta} accessibilityRole="button">
              <View style={s.ctaIcone}><Ico n="play" size={34} /></View>
              <View style={{ flex: 1 }}>
                <Text style={s.ctaT}>{emAndamento ? 'Continuar de onde parou' : 'Começar encontro'}</Text>
                <Text style={s.ctaS} numberOfLines={2}>Encontro {atual.n} · {atual.t}</Text>
              </View>
              <Text style={s.ctaSeta}>›</Text>
            </Pressable>
          </Pulso>
        ) : (
          <Pressable onPress={() => router.push('/depois')} style={s.cta}>
            <View style={s.ctaIcone}><Text style={{ fontSize: 22 }}>🏁</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={s.ctaT}>Jornada concluída!</Text>
              <Text style={s.ctaS}>Veja o que vem depois do décimo encontro.</Text>
            </View>
            <Text style={s.ctaSeta}>›</Text>
          </Pressable>
        )}
      </Aparece>

      {proximo && (
        <Aparece atraso={220}>
          <Pressable onPress={() => router.push('/encontro/' + proximo.n)} style={s.linhaCard}>
            <Ico n="data" size={34} />
            <View style={{ flex: 1 }}>
              <Text style={s.linhaT}>Próximo encontro</Text>
              <Text style={estilos.nota} numberOfLines={1}>{proximo.n}. {proximo.t}</Text>
            </View>
            <Text style={s.seta}>›</Text>
          </Pressable>
        </Aparece>
      )}

      <Text style={s.secao}>Acesso rápido</Text>
      <Aparece atraso={280}>
        <View style={s.grade}>
          {[
            { i: 'biblia', t: 'Bíblia', f: () => Linking.openURL('https://www.bible.com/bible/129/JHN.1') },
            { i: 'oracao', t: 'Oração', f: () => router.push('/oracao') },
            { i: 'comunidade', t: 'Comunidade', f: () => router.push('/comunidade') },
            { i: 'ritmo', t: 'Ritmo', f: () => router.push('/ritmo') },
          ].map(a => (
            <Pressable key={a.t} onPress={a.f} style={s.rapido} accessibilityRole="button">
              <Ico n={a.i} size={38} />
              <Text style={s.rapidoT} numberOfLines={1}>{a.t}</Text>
            </Pressable>
          ))}
        </View>
      </Aparece>

      <Avisos />
      <View style={estilos.card}>
        <Text style={estilos.nota}>SEU DISCIPULADOR</Text>
        <Text style={[estilos.texto, { fontWeight: '800', marginTop: 2 }]}>{discipulador ? discipulador.nome : 'Ainda não designado'}</Text>
        {!discipulador && <Text style={estilos.nota}>A liderança fará essa indicação.</Text>}
      </View>
      <Pressable onPress={() => router.push('/depois')} style={s.linhaCard}>
        <Ico n="broto" size={34} />
        <View style={{ flex: 1 }}><Text style={s.linhaT}>Depois do décimo</Text><Text style={estilos.nota}>Os próximos passos da sua caminhada</Text></View>
        <Text style={s.seta}>›</Text>
      </Pressable>
    </>
  );
}

function CartaoDiscipulo({ d }: { d: Perfil }) {
  const router = useRouter();
  const [m, setM] = useState<any>(null);
  useEffect(() => { api.metricas(d.id).then(setM).catch(() => setM(null)); }, [d.id]);
  return (
    <Pressable onPress={() => router.push({ pathname: '/discipulo/[id]', params: { id: d.id, nome: d.nome } })} style={estilos.card}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <AvatarView nome={d.nome} tamanho={44} />
        <Text style={[estilos.texto, { fontWeight: '800', flex: 1 }]} numberOfLines={1}>{d.nome}</Text>
      </View>
      {m ? (
        <>
          <View style={{ marginTop: 10 }}><Barra valor={m.concluidos} total={10} /></View>
          <Text style={[estilos.nota, { marginTop: 6 }]}>
            {m.diasAtivos7 ? m.diasAtivos7 + ' dia(s) ativo(s) nos últimos 7' : 'Sem atividade nos últimos 7 dias'}
          </Text>
          <Semanas dados={m.semanas} />
        </>
      ) : <Text style={estilos.nota}>Carregando progresso…</Text>}
      <Text style={{ color: T.cy, fontWeight: '800', marginTop: 8 }}>Ver acompanhamento →</Text>
    </Pressable>
  );
}

function HomeDiscipulador() {
  const router = useRouter();
  const [lista, setLista] = useState<Perfil[] | null>(null);
  useEffect(() => { api.discipulos().then(setLista).catch(() => setLista([])); }, []);
  return (
    <>
      <Aparece><Topo titulo="Conduzir é viver junto" sub="Você conduz conversas, não dá aulas." /></Aparece>
      <Avisos />
      <View style={s.atalhos}>
        {[{ t: '📊 Relatórios', r: '/relatorios' }, { t: '📝 Avaliação', r: '/avaliacao' }, { t: '⏱ Ritmo', r: '/ritmo' }].map(a => (
          <Pressable key={a.r} onPress={() => router.push(a.r as any)} style={s.atalho}><Text style={s.atalhoT} numberOfLines={1}>{a.t}</Text></Pressable>
        ))}
      </View>
      <Text style={s.secao}>Manual do discipulador</Text>
      <View style={s.mapa}>
        {ENC.map((e: any) => {
          const cor = (BLOCOS as any)[e.n] ? (BLOCOS as any)[e.n][1] : T.cy;
          return (
            <Pressable key={e.n} onPress={() => router.push('/conduzir/' + e.n)} style={s.mapaItem}>
              <View style={[s.mapaNum, { backgroundColor: cor }]}><Text style={s.mapaNumT}>{e.n}</Text></View>
              <Text style={s.mapaT} numberOfLines={2}>{e.t}</Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={s.secao}>Progresso dos meus discípulos</Text>
      {lista === null && <Carregando />}
      {lista && lista.length === 0 && <Vazio icone="broto" titulo="Nenhum discípulo ainda" texto="A liderança faz a designação e eles aparecem aqui." />}
      {lista && lista.map(d => <CartaoDiscipulo key={d.id} d={d} />)}
    </>
  );
}

function PainelAdmin() {
  const { caps, recarregar } = useSessao();
  const router = useRouter();
  const [usuarios, setUsuarios] = useState<any[] | null>(null);
  const [codigo, setCodigo] = useState('');
  const [discs, setDiscs] = useState<any[]>([]);
  const carregar = useCallback(async () => {
    const u = await api.usuariosAdmin();
    setUsuarios(u);
    setDiscs(u.filter((x: any) => x.papel === 'discipulador'));
  }, []);
  useEffect(() => { carregar().catch(() => setUsuarios([])); }, [carregar]);

  function designar(aluno: any) {
    const botoes = discs.map((d: any) => ({
      text: d.nome,
      onPress: async () => {
        try { await api.designar(aluno.id, d.id); await carregar(); }
        catch (e: any) { Alert.alert('Não foi possível designar', e.message); }
      },
    }));
    if (aluno.discipuladorId) botoes.push({ text: 'Remover discipulador', onPress: async () => { await api.designar(aluno.id, null); carregar(); } } as any);
    botoes.push({ text: 'Cancelar', style: 'cancel' } as any);
    Alert.alert('Designar discipulador', 'Para ' + aluno.nome, botoes as any);
  }

  async function liberar() {
    try { await api.ativarAcesso(codigo.trim()); await recarregar(); Alert.alert('Acesso liberado', 'Agora aparecem os três modos.'); }
    catch (e: any) { Alert.alert('Código inválido', e.message); }
  }

  return (
    <>
      <Aparece><Topo titulo="Administração" sub="Designações e acompanhamento geral." /></Aparece>
      <Pressable onPress={() => router.push('/relatorios')} style={s.linhaCard}>
        <Text style={{ fontSize: 22 }}>📊</Text>
        <View style={{ flex: 1 }}><Text style={s.linhaT}>Relatórios</Text><Text style={estilos.nota}>Conclusão e atividade semanal</Text></View>
        <Text style={s.seta}>›</Text>
      </Pressable>
      {!caps.curso && (
        <View style={estilos.card}>
          <Text style={estilos.subtitulo}>Liberar versão completa</Text>
          <Text style={estilos.nota}>Digite o código de acesso para usar também as funções de discípulo e discipulador.</Text>
          <TextInput style={estilos.input} value={codigo} onChangeText={setCodigo} autoCapitalize="none" placeholderTextColor={T.sub} />
          <Botao texto="Liberar acesso" onPress={liberar} />
        </View>
      )}
      <Text style={s.secao}>Designações</Text>
      <Text style={[estilos.nota, { marginBottom: 8 }]}>Toque em um discípulo para designar o discipulador. Respostas e registro não aparecem aqui.</Text>
      {usuarios === null && <Carregando />}
      {usuarios && usuarios.filter((u: any) => u.papel === 'aluno').length === 0 && <Vazio icone="comunidade" titulo="Nenhum discípulo cadastrado" texto="Quando alguém criar conta, aparece aqui." />}
      {usuarios && usuarios.filter((u: any) => u.papel === 'aluno').map((u: any) => {
        const disc = usuarios.find((x: any) => x.id === u.discipuladorId);
        return (
          <Pressable key={u.id} onPress={() => designar(u)} style={estilos.card}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <AvatarView nome={u.nome} tamanho={44} />
              <View style={{ flex: 1 }}>
                <Text style={[estilos.texto, { fontWeight: '800' }]} numberOfLines={1}>{u.nome}</Text>
                <Text style={estilos.nota} numberOfLines={2}>Discipulador: {disc ? disc.nome : 'nenhum'} · {u.concluidos.length}/10 concluídos</Text>
              </View>
            </View>
          </Pressable>
        );
      })}
    </>
  );
}

export default function Home() {
  const { modoAtual } = useSessao();
  return (
    <ScrollView style={{ backgroundColor: T.bg }} contentContainerStyle={[estilos.pagina, { paddingTop: 52 }]}>
      <Seletor />
      {modoAtual === 'aluno' && <HomeAluno />}
      {modoAtual === 'discipulador' && <HomeDiscipulador />}
      {modoAtual === 'admin' && <PainelAdmin />}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  seletor: { flexDirection: 'row', backgroundColor: T.card, borderRadius: 14, padding: 4, marginBottom: 14, borderWidth: 1, borderColor: T.line },
  seg: { flex: 1, minHeight: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 11, paddingHorizontal: 6 },
  segOn: { backgroundColor: T.bl },
  segT: { color: T.sub, fontWeight: '800', fontSize: 14 },
  topo: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  marca: { color: T.cy, fontWeight: '900', letterSpacing: 2, fontSize: 12 },
  ola: { color: T.text, fontSize: 26, fontWeight: '900', marginTop: 2 },
  jornada: { backgroundColor: T.card, borderRadius: 20, padding: 16, borderWidth: 1, borderColor: T.line, marginBottom: 12 },
  cardT: { color: T.text, fontWeight: '800', fontSize: 16 },
  etapas: { flexDirection: 'row', marginTop: 16, gap: 8 },
  etapa: { flex: 1, alignItems: 'center' },
  etapaBola: { width: 52, height: 52, borderRadius: 26, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  etapaN: { fontWeight: '900', fontSize: 13 },
  etapaT: { color: T.sub, fontSize: 12, textAlign: 'center', marginTop: 6, fontWeight: '600' },
  cta: { backgroundColor: T.or, borderRadius: 18, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12, minHeight: 72 },
  ctaIcone: { width: 44, height: 44, borderRadius: 12, backgroundColor: 'rgba(0,0,0,0.18)', alignItems: 'center', justifyContent: 'center' },
  ctaT: { color: '#fff', fontWeight: '900', fontSize: 17 },
  ctaS: { color: '#fff', opacity: 0.92, marginTop: 2, fontSize: 13 },
  ctaSeta: { color: '#fff', fontSize: 30, fontWeight: '300' },
  linhaCard: { backgroundColor: T.card, borderRadius: 16, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderColor: T.line, marginBottom: 12, minHeight: 60 },
  linhaT: { color: T.text, fontWeight: '800', fontSize: 15 },
  seta: { color: T.sub, fontSize: 26 },
  secao: { color: T.text, fontWeight: '900', fontSize: 17, marginTop: 10, marginBottom: 10 },
  grade: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  rapido: { flex: 1, backgroundColor: T.card, borderRadius: 16, borderWidth: 1, borderColor: T.line, alignItems: 'center', paddingVertical: 14, minHeight: 76, justifyContent: 'center', gap: 6 },
  rapidoT: { color: T.text, fontSize: 12, fontWeight: '700' },
  atalhos: { flexDirection: 'row', gap: 8, marginBottom: 4 },
  atalho: { flex: 1, minHeight: 44, backgroundColor: T.card, borderWidth: 1, borderColor: T.line, borderRadius: 14, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  atalhoT: { color: T.text, fontWeight: '700', fontSize: 13 },
  mapa: { gap: 8 },
  mapaItem: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: T.card, borderRadius: 14, borderWidth: 1, borderColor: T.line, padding: 12, minHeight: 56 },
  mapaNum: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  mapaNumT: { color: '#07111F', fontWeight: '900' },
  mapaT: { color: T.text, fontWeight: '700', flex: 1, fontSize: 15 },
});
