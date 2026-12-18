import { useReducer, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '../../ui/Button';
import { Screen } from '../../ui/Screen';
import { colors, space, type } from '../../ui/theme';
import { DERMO_ROUNDS } from '../dermo-content';
import { dermoReducer, dermoScore, isDermoCorrect, startDermo } from '../dermo-engine';
import { AnswerButton } from './ChoiceView';

export function DermoFlow({ onExit }: { onExit: () => void }) {
  const [run, dispatch] = useReducer(dermoReducer, undefined, startDermo);
  const [deep, setDeep] = useState(false);
  const round = DERMO_ROUNDS[run.index];

  if (!round) {
    return (
      <Screen key="dermo-result">
        <Notice />
        <Text style={type.title} accessibilityRole="header">Akademi turu tamamlandı</Text>
        <View style={styles.score}>
          <Text style={type.heading}>{dermoScore(run)} / {DERMO_ROUNDS.length} doğru değerlendirme</Text>
        </View>
        {DERMO_ROUNDS.map((r, i) => (
          <View key={r.id} style={styles.summary}>
            <Text style={type.bodyStrong}>{isDermoCorrect(r, run.answers[i]) ? '✓' : '✕'} {r.title}</Text>
            <Text style={type.body}>{r.explain}</Text>
          </View>
        ))}
        <Text style={[type.small, styles.block]}>Bu deneme kaydedilmedi.</Text>
        <View style={styles.actions}>
          <Button label="Tekrar oyna" onPress={() => { setDeep(false); dispatch({ type: 'restart' }); }} />
          <Button label="Lab girişine dön" variant="secondary" onPress={onExit} />
        </View>
      </Screen>
    );
  }

  const selected = run.answers[run.index];
  const answered = selected !== undefined;
  const right = answered && isDermoCorrect(round, selected);

  return (
    <Screen key={round.id}>
      <Notice />
      <View style={styles.top}>
        <Text style={type.small}>{round.section} · {run.index + 1}/{DERMO_ROUNDS.length}</Text>
        <Button label="Kapat" variant="text" onPress={onExit} />
      </View>
      <View style={styles.segments} accessible accessibilityLabel={`Alıştırma ${run.index + 1} / ${DERMO_ROUNDS.length}`}>
        {DERMO_ROUNDS.map((r, i) => <View key={r.id} style={[styles.segment, i <= run.index && styles.active]} />)}
      </View>
      <Text style={[type.question, styles.block]} accessibilityRole="header">{round.title}</Text>
      <View style={styles.situation}>
        <Text style={type.body}>{round.kind === 'choice' && round.label ? 'Kurgusal etiketin seçilmiş satırları (tam formül değil).' : round.situation}</Text>
        {round.kind === 'choice' && round.label ? <Text style={type.bodyStrong}>{round.label}</Text> : null}
      </View>
      <Text style={[type.heading, styles.block]}>{round.prompt}</Text>
      {round.kind === 'order' ? (
        <View style={styles.actions}>
          <View style={styles.slots} accessibilityLiveRegion="polite">
            {round.correctOrder.map((_, i) => (
              <View key={i} style={styles.slot}>
                <Text style={type.bodyStrong}>{i + 1}.</Text>
                <Text style={[type.body, styles.slotValue]}>{run.order[i] === undefined ? 'Adım seç' : round.options[run.order[i]]}</Text>
              </View>
            ))}
          </View>
          {!answered ? (
            <>
              {run.order.length < round.correctOrder.length ? round.options.map((option, i) => (
                run.order.includes(i) ? null : <Button key={option} label={option} variant="secondary"
                  onPress={() => dispatch({ type: 'pick', index: run.index, option: i })} />
              )) : <Text style={type.small}>Dışarıda kalan: {round.options.filter((_, i) => !run.order.includes(i)).join(', ')}</Text>}
              <Button label="Son adımı geri al" variant="text" disabled={!run.order.length} onPress={() => dispatch({ type: 'undo', index: run.index })} />
              <Button label="Rutini kontrol et" disabled={run.order.length !== round.correctOrder.length} onPress={() => dispatch({ type: 'submit', index: run.index })} />
            </>
          ) : (
            <View style={styles.solution}>
              <Text style={type.bodyStrong}>Örnek doğru sıra</Text>
              {round.correctOrder.map((option, i) => <Text key={option} style={type.body}>{i + 1}. {round.options[option]}</Text>)}
            </View>
          )}
        </View>
      ) : (
        <View style={[styles.actions, round.kind === 'ingredient' && styles.inci]}>
          {round.kind === 'ingredient' ? <Text style={type.small}>Örnek INCI etiketi</Text> : null}
          {round.options.map((option, i) => (
            <AnswerButton key={option} text={option} disabled={answered}
              state={!answered ? 'idle' : i === round.correct ? 'correct' : i === selected ? 'wrong' : 'dim'}
              onPress={() => dispatch({ type: 'pick', index: run.index, option: i })} />
          ))}
        </View>
      )}
      {answered ? (
        <View style={styles.feedback} accessibilityLiveRegion="polite">
          <Text style={[type.heading, { color: right ? colors.correct : colors.wrong }]}>{right ? 'Doğru değerlendirme' : 'Bir daha düşün'}</Text>
          <Text style={type.body}>{round.explain}</Text>
          <Text style={type.small}>Tezgâhta söyleyebileceğin cümle</Text>
          <Text style={type.bodyStrong}>“{round.sentence}”</Text>
          <Button label={deep ? 'Derinleş’i kapat' : 'Derinleş'} variant="secondary" onPress={() => setDeep((x) => !x)} />
          {deep ? (
            <View style={styles.deep}>
              <Text style={type.body}>{round.deep}</Text>
              {round.sources.map((s) => <View key={s.url}><Text style={type.bodyStrong}>{s.title}</Text><Text selectable style={type.small}>{s.url}</Text></View>)}
              <Text style={type.small}>Kaynak incelemesi: 18.12.2026 · Eczacı onayı bekleniyor.</Text>
            </View>
          ) : null}
          <Button label={run.index === DERMO_ROUNDS.length - 1 ? 'Sonucu gör' : 'Sıradaki alıştırma'}
            onPress={() => { setDeep(false); dispatch({ type: 'next', index: run.index }); }} />
        </View>
      ) : null}
    </Screen>
  );
}

function Notice() {
  return <View style={styles.notice} accessibilityRole="alert"><Text style={type.small}>Dermokozmetik Akademisi · Kurgusal profiller, onaysız eğitim taslağı; tanı veya tedavi için kullanılmaz.</Text></View>;
}

const styles = StyleSheet.create({
  notice: { borderLeftWidth: 4, borderLeftColor: colors.attention, paddingLeft: 12 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.xs },
  segments: { flexDirection: 'row', gap: 4 },
  segment: { flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.foil },
  active: { backgroundColor: colors.ink },
  block: { marginTop: space.md },
  situation: { marginTop: space.sm, borderLeftWidth: 4, borderLeftColor: colors.ink, paddingLeft: 12, gap: space.xs },
  actions: { gap: space.xs, marginTop: space.sm },
  inci: { borderWidth: 2, borderColor: colors.ink, padding: 8 },
  slots: { borderTopWidth: 2, borderBottomWidth: 2, borderColor: colors.edge },
  slot: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8, borderBottomWidth: 1, borderColor: colors.edge },
  slotValue: { flex: 1, minWidth: 0 },
  solution: { paddingVertical: space.xs, gap: 4 },
  feedback: { borderTopWidth: 2, borderColor: colors.edge, paddingTop: space.sm, marginTop: space.md, gap: space.xs },
  deep: { gap: space.xs },
  score: { marginTop: space.md, paddingVertical: space.sm, borderTopWidth: 2, borderBottomWidth: 2, borderColor: colors.ink },
  summary: { paddingVertical: space.sm, borderBottomWidth: 1, borderColor: colors.edge, gap: 4 },
});
