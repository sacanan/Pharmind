import { useReducer, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '../../ui/Button';
import { Screen } from '../../ui/Screen';
import { colors, space, type } from '../../ui/theme';
import { COUNTER_CASES } from '../counter-content';
import { counterReducer, QUESTION_BUDGET, startCounter } from '../counter-engine';
import { AnswerButton } from './ChoiceView';

export function CounterFlow({ onExit }: { onExit: () => void }) {
  const [run, dispatch] = useReducer(counterReducer, undefined, startCounter);
  const [deep, setDeep] = useState(false);
  const current = COUNTER_CASES[run.round];
  const result = run.results[run.round];
  const left = QUESTION_BUDGET - run.asked.length;

  if (!current) {
    const correct = run.results.filter((r) => r.correct).length;
    const relevant = run.results.reduce((sum, r) => sum + r.relevant, 0);
    return (
      <Screen key="counter-result">
        <Notice />
        <Text style={type.title} accessibilityRole="header">Tezgâh tamamlandı</Text>
        <View style={styles.score}>
          <Text style={type.heading}>{correct} / {COUNTER_CASES.length} uygun karar</Text>
          <Text style={type.body}>{relevant} / {COUNTER_CASES.length * QUESTION_BUDGET} gerekli bilgi</Text>
        </View>
        {run.results.map((r, i) => (
          <View key={COUNTER_CASES[i].id} style={styles.summary}>
            <Text style={type.bodyStrong}>{COUNTER_CASES[i].title}</Text>
            <Text style={type.small}>{r.correct ? '✓ Uygun karar' : '✕ Karar tekrar edilmeli'} · {r.relevant}/2 gerekli bilgi</Text>
            <Text style={type.body}>{COUNTER_CASES[i].takeaway}</Text>
          </View>
        ))}
        <Text style={[type.small, styles.block]}>Bu deneme için puan veya ilerleme kaydedilmedi.</Text>
        <View style={styles.actions}>
          <Button label="Tekrar oyna" onPress={() => { setDeep(false); dispatch({ type: 'restart' }); }} />
          <Button label="Lab girişine dön" variant="secondary" onPress={onExit} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen key={current.id}>
      <Notice />
      <View style={styles.top}>
        <Text style={type.small}>Vaka {run.round + 1} / {COUNTER_CASES.length}</Text>
        <Button label="Kapat" variant="text" onPress={onExit} />
      </View>
      <View style={styles.segments} accessible accessibilityLabel={`Vaka ${run.round + 1} / ${COUNTER_CASES.length}`}>
        {COUNTER_CASES.map((c, i) => <View key={c.id} style={[styles.segment, i <= run.round && styles.active]} />)}
      </View>
      <Text style={[type.question, styles.block]} accessibilityRole="header">{current.title}</Text>
      <View style={styles.quote}>
        <Text style={type.small}>Danışan</Text>
        <Text style={type.heading}>“{current.quote}”</Text>
      </View>
      <View style={styles.block}>
        <Text style={type.heading} accessibilityRole="header">Ne sorarsın?</Text>
        <Text style={type.small} accessibilityLiveRegion="polite">Kalan soru hakkı: {left}</Text>
      </View>
      <View style={styles.actions}>
        {current.questions.map((q, i) => {
          const asked = run.asked.includes(i);
          return (
            <View key={q.label}>
              <Button label={q.label} variant="secondary" disabled={asked || left === 0} onPress={() => dispatch({ type: 'ask', round: run.round, index: i })} />
              {asked ? <Text style={styles.reply} accessibilityLiveRegion="polite">{q.reply}</Text> : null}
            </View>
          );
        })}
      </View>
      {left === 0 ? (
        <View style={styles.block}>
          <Text style={type.heading} accessibilityRole="header">Nasıl yanıt verirsin?</Text>
          <View style={styles.actions}>
            {current.choices.map((choice, i) => (
              <AnswerButton key={choice} text={choice} disabled={!!result}
                state={!result ? 'idle' : i === result.expected ? 'correct' : i === result.selected ? 'wrong' : 'dim'}
                onPress={() => dispatch({ type: 'choose', round: run.round, index: i })} />
            ))}
          </View>
        </View>
      ) : null}
      {result ? (
        <View style={styles.feedback} accessibilityLiveRegion="polite">
          <Text style={[type.heading, { color: result.correct ? colors.correct : colors.wrong }]}>
            {result.correct ? 'Uygun karar' : 'Bir daha düşün'}
          </Text>
          <Text style={type.bodyStrong}>{result.relevant}/2 gerekli bilgiyi sordun.</Text>
          {result.relevant < QUESTION_BUDGET ? (
            <Text style={type.body}>Eksik bilgi: {current.questions.filter((q, i) => q.relevant && !run.asked.includes(i)).map((q) => q.label).join(' ')}</Text>
          ) : null}
          <Text style={type.body}>{current.takeaway}</Text>
          <Text style={type.small}>Tezgâhta söyleyebileceğin cümle</Text>
          <Text style={type.bodyStrong}>“{result.relevant === QUESTION_BUDGET ? current.sentence : 'Eksik bilgiyi birlikte netleştirelim; sonra seçenekleri değerlendirebiliriz.'}”</Text>
          <Button label={deep ? 'Derinleş’i kapat' : 'Derinleş'} variant="secondary" onPress={() => setDeep((x) => !x)} />
          {deep ? <Text style={type.body}>{current.deep}</Text> : null}
          <Button label={run.round === COUNTER_CASES.length - 1 ? 'Sonucu gör' : 'Sıradaki vaka'} onPress={() => { setDeep(false); dispatch({ type: 'next', round: run.round }); }} />
        </View>
      ) : null}
    </Screen>
  );
}

function Notice() {
  return (
    <View style={styles.notice} accessibilityRole="alert">
      <Text style={type.small}>Eczane Tezgâhı · Kurgusal test vakaları, onaysız; tıbbi bilgi olarak kullanılmaz.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  notice: { borderLeftWidth: 4, borderLeftColor: colors.attention, paddingLeft: 12 },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  segments: { flexDirection: 'row', gap: 4 },
  segment: { flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.foil },
  active: { backgroundColor: colors.ink },
  block: { marginTop: space.md, gap: space.xs },
  quote: { marginTop: space.sm, borderLeftWidth: 4, borderLeftColor: colors.ink, paddingLeft: 12, gap: 4 },
  actions: { marginTop: space.sm, gap: space.xs },
  reply: { ...type.body, paddingVertical: 8, paddingHorizontal: 12, borderLeftWidth: 2, borderLeftColor: colors.edge },
  feedback: { marginTop: space.md, paddingTop: space.sm, borderTopWidth: 2, borderTopColor: colors.edge, gap: space.xs },
  score: { marginTop: space.md, paddingVertical: space.sm, borderTopWidth: 2, borderBottomWidth: 2, borderColor: colors.ink, gap: 4 },
  summary: { paddingVertical: space.sm, borderBottomWidth: 1, borderColor: colors.edge, gap: 4 },
});
