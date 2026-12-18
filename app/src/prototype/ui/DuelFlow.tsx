import { useReducer, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '../../ui/Button';
import { Screen } from '../../ui/Screen';
import { colors, space, type } from '../../ui/theme';
import { DUEL_ROUNDS, type DuelPick, type DuelProduct } from '../duel-content';
import { correctCount, costPer100, duelReducer, expectedPick, startDuel } from '../duel-engine';
import { AnswerButton } from './ChoiceView';

const PICKS: readonly DuelPick[] = ['a', 'b', 'neither'];
const tl = (value: number) => value.toFixed(2).replace('.', ',') + ' TL';

export function DuelFlow({ onExit }: { onExit: () => void }) {
  const [run, dispatch] = useReducer(duelReducer, undefined, startDuel);
  const [deep, setDeep] = useState(false);
  const round = DUEL_ROUNDS[run.index];

  if (!round) {
    return (
      <Screen key="duel-result">
        <Notice />
        <Text style={type.title} accessibilityRole="header">Düello tamamlandı</Text>
        <View style={styles.score}>
          <Text style={type.heading}>{correctCount(run)} / {DUEL_ROUNDS.length} doğru değerlendirme</Text>
        </View>
        {DUEL_ROUNDS.map((r, i) => (
          <View key={r.id} style={styles.summary}>
            <Text style={type.bodyStrong}>{run.answers[i] === expectedPick(r) ? '✓' : '✕'} {r.title}</Text>
            <Text style={type.body}>{r.explain}</Text>
            {r.criterion === 'cost' ? <Text style={type.body}>A: {tl(costPer100(r.a))} · B: {tl(costPer100(r.b))}</Text> : null}
            <Text style={type.small}>{r.limit}</Text>
          </View>
        ))}
        <Text style={[type.small, styles.block]}>Turların tek bir genel ürün kazananı yoktur. Deneme kaydedilmedi.</Text>
        <View style={styles.actions}>
          <Button label="Tekrar oyna" onPress={() => { setDeep(false); dispatch({ type: 'restart' }); }} />
          <Button label="Lab girişine dön" variant="secondary" onPress={onExit} />
        </View>
      </Screen>
    );
  }

  const selected = run.answers[run.index];
  const answered = selected !== undefined;
  const expected = expectedPick(round);
  const right = selected === expected;
  const labels: Record<DuelPick, string> = {
    a: `A · ${round.a.form}`,
    b: `B · ${round.b.form}`,
    neither: round.criterion === 'cost' ? 'Maliyet eşit' : 'Bu bilgilerle belirlenemez',
  };
  return (
    <Screen key={round.id}>
      <Notice />
      <View style={styles.top}>
        <Text style={type.small}>Düello {run.index + 1} / {DUEL_ROUNDS.length}</Text>
        <Button label="Kapat" variant="text" onPress={onExit} />
      </View>
      <View style={styles.segments} accessible accessibilityLabel={`Düello ${run.index + 1} / ${DUEL_ROUNDS.length}`}>
        {DUEL_ROUNDS.map((r, i) => <View key={r.id} style={[styles.segment, i <= run.index && styles.active]} />)}
      </View>
      <Text style={[type.question, styles.block]} accessibilityRole="header">{round.title}</Text>
      <Text style={[type.body, styles.smallGap]}>{round.prompt}</Text>
      <Comparison a={round.a} b={round.b} showCost={round.criterion === 'cost'} />
      <View style={styles.actions}>
        {PICKS.map((pick) => (
          <AnswerButton key={pick} text={labels[pick]}
            state={!answered ? 'idle' : pick === expected ? 'correct' : pick === selected ? 'wrong' : 'dim'}
            disabled={answered} onPress={() => dispatch({ type: 'answer', index: run.index, pick })} />
        ))}
      </View>
      {answered ? (
        <View style={styles.feedback} accessibilityLiveRegion="polite">
          <Text style={[type.heading, { color: right ? colors.correct : colors.wrong }]}>
            {right ? 'Doğru değerlendirme' : 'Ölçütü tekrar düşün'}
          </Text>
          {round.criterion === 'cost' ? (
            <View style={styles.split}>
              <View style={styles.cell}><Text style={type.small}>A · 100 mg</Text><Text style={type.heading}>{tl(costPer100(round.a))}</Text></View>
              <View style={styles.cell}><Text style={type.small}>B · 100 mg</Text><Text style={type.heading}>{tl(costPer100(round.b))}</Text></View>
            </View>
          ) : null}
          <Text style={type.body}>{round.explain}</Text>
          <Text style={type.bodyStrong}>{round.limit}</Text>
          <Button label={deep ? 'Derinleş’i kapat' : 'Derinleş'} variant="secondary" onPress={() => setDeep((d) => !d)} />
          {deep ? (
            <View style={styles.deep}>
              <Text style={type.body}>{round.deep}</Text>
              {round.sources.map((source) => (
                <View key={source.url}>
                  <Text style={type.bodyStrong}>{source.title}</Text>
                  <Text selectable style={type.small}>{source.url}</Text>
                </View>
              ))}
              {round.sources.length ? <Text style={type.small}>Kaynak incelendi: 18.12.2026 · Eczacı onayı bekliyor.</Text> : null}
            </View>
          ) : null}
          <Button label={run.index === DUEL_ROUNDS.length - 1 ? 'Sonucu gör' : 'Sıradaki düello'}
            onPress={() => { setDeep(false); dispatch({ type: 'next', index: run.index }); }} />
        </View>
      ) : null}
    </Screen>
  );
}

function Notice() {
  return (
    <View style={styles.notice} accessibilityRole="alert">
      <Text style={type.small}>Ürün Düellosu · Kurgusal etiketler ve bilimsel taslak. Onaysız; tıbbi bilgi olarak kullanılmaz.</Text>
    </View>
  );
}

function Comparison({ a, b, showCost }: { a: DuelProduct; b: DuelProduct; showCost: boolean }) {
  const rows = [
    { label: 'Magnezyum formu', a: a.form, b: b.form },
    { label: 'Elementel Mg / günlük porsiyon', a: `${a.elementalMg} mg`, b: `${b.elementalMg} mg` },
    { label: 'Ek içerik / günlük porsiyon', a: a.extra, b: b.extra },
    ...(showCost ? [
      { label: 'Kutudaki günlük porsiyon', a: String(a.days), b: String(b.days) },
      { label: 'Kutu fiyatı (örnek)', a: `${a.price} TL`, b: `${b.price} TL` },
    ] : []),
  ];
  return (
    <View style={styles.compare}>
      <View style={styles.split}>
        <View style={styles.headerCell}><Text style={styles.headerText}>A</Text></View>
        <View style={styles.headerCell}><Text style={styles.headerText}>B</Text></View>
      </View>
      {rows.map((row) => (
        <View key={row.label} style={styles.row} accessible accessibilityLabel={`${row.label}: A ${row.a}, B ${row.b}`}>
          <Text style={type.small}>{row.label}</Text>
          <View style={styles.split}>
            <View style={styles.cell}><Text style={type.bodyStrong}>{row.a}</Text></View>
            <View style={styles.cell}><Text style={type.bodyStrong}>{row.b}</Text></View>
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  notice: { borderLeftWidth: 4, borderLeftColor: colors.attention, paddingLeft: 12 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  segments: { flexDirection: 'row', gap: 4 },
  segment: { flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.foil },
  active: { backgroundColor: colors.ink },
  block: { marginTop: space.md },
  smallGap: { marginTop: space.xs },
  compare: { marginTop: space.sm, borderTopWidth: 2, borderBottomWidth: 2, borderColor: colors.ink },
  split: { flexDirection: 'row', gap: space.xs },
  headerCell: { flex: 1, minWidth: 0, backgroundColor: colors.ink, padding: 8 },
  headerText: { ...type.heading, color: colors.paper },
  row: { paddingVertical: 6, borderBottomWidth: 1, borderColor: colors.edge, gap: 2 },
  cell: { flex: 1, minWidth: 0, paddingHorizontal: 8 },
  actions: { gap: space.xs, marginTop: space.sm },
  feedback: { borderTopWidth: 2, borderColor: colors.edge, paddingTop: space.sm, marginTop: space.md, gap: space.xs },
  deep: { gap: space.xs },
  score: { marginTop: space.md, borderBottomWidth: 2, borderColor: colors.ink, paddingBottom: space.sm },
  summary: { paddingVertical: space.sm, borderBottomWidth: 1, borderColor: colors.edge, gap: 4 },
});
