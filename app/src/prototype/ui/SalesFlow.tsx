import { useReducer, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '../../ui/Button';
import { Screen } from '../../ui/Screen';
import { colors, space, type } from '../../ui/theme';
import { SALES_CASES, SALES_REVIEW_DATE, SALES_SOURCES } from '../sales-content';
import { salesAnswer, salesReducer, salesSummary, startSales } from '../sales-engine';
import { AnswerButton } from './ChoiceView';

export function SalesFlow({ onExit }: { onExit: () => void }) {
  const [run, dispatch] = useReducer(salesReducer, undefined, startSales);
  const [deep, setDeep] = useState(false);
  const current = SALES_CASES[run.caseIndex];
  const choice = salesAnswer(run);
  const summary = salesSummary(run);
  if (!current) {
    return (
      <Screen key="sales-result">
        <Notice />
        <Text style={[type.title, styles.block]} accessibilityRole="header">Görüşme tamamlandı</Text>
        <Text style={type.heading}>{summary.reduce((n, s) => n + s.correct, 0)} / 8 uygun iletişim kararı</Text>
        {summary.map((s, i) => (
          <View key={s.skill} style={styles.review}>
            <Text style={type.heading}>{s.skill} · {s.correct}/{s.total}</Text>
            <Text style={type.body}>{SALES_CASES[i].takeaway}</Text>
          </View>
        ))}
        <Text style={type.small}>Satış adedi veya ciro ölçülmedi. Bu deneme kaydedilmez.</Text>
        <Button label="Tekrar oyna" onPress={() => { setDeep(false); dispatch({ type: 'restart' }); }} />
        <Button label="Lab girişine dön" variant="secondary" onPress={onExit} />
      </Screen>
    );
  }
  const step = current.steps[run.step];
  return (
    <Screen key={current.id + '-' + run.step}>
      <Notice />
      <View style={styles.top}>
        <Text style={type.small}>Görüşme {run.caseIndex + 1}/{SALES_CASES.length} · {run.step + 1}/2</Text>
        <Button label="Kapat" variant="text" onPress={onExit} />
      </View>
      <View style={styles.segments} accessible accessibilityLabel={`Tamamlanan karar: ${run.answers.length}/8`}>
        {Array.from({ length: 8 }, (_, i) => <View key={i} style={[styles.segment, i < run.answers.length && styles.active]} />)}
      </View>
      <Text style={[type.small, styles.block]}>{current.skill}</Text>
      <Text style={[type.question, styles.title]} accessibilityRole="header">{current.title}</Text>
      <Text style={[type.body, styles.block]}>{current.context}</Text>
      <View style={styles.quote}>
        <Text style={type.small}>Danışan</Text>
        <Text style={type.heading}>{step.prompt}</Text>
      </View>
      <View style={styles.actions}>
        {step.options.map((option, i) => (
          <AnswerButton key={i} text={option.text} disabled={!!choice}
            state={!choice ? 'idle' : option.appropriate ? 'correct' : choice.option === i ? 'wrong' : 'dim'}
            onPress={() => dispatch({ type: 'choose', caseIndex: run.caseIndex, step: run.step, option: i })} />
        ))}
      </View>
      {choice ? (
        <View style={styles.feedback} accessibilityLiveRegion="polite">
          <Text style={[type.heading, { color: choice.appropriate ? colors.correct : colors.wrong }]}>
            {choice.appropriate ? 'Uygun yaklaşım' : 'Yaklaşımını gözden geçir'}
          </Text>
          <Text style={type.body}>{step.options[choice.option].feedback}</Text>
          <Text style={type.bodyStrong}>{current.takeaway}</Text>
          <Button label={deep ? 'Kaynakları kapat' : 'Derinleş ve kaynaklar'} variant="secondary" onPress={() => setDeep((d) => !d)} />
          {deep ? (
            <View style={styles.actions}>
              <Text style={type.body}>Kişinin ihtiyacı, yararı ve tercihleri önce gelir. Satın almama veya kararı erteleme de geçerli seçeneklerdir.</Text>
              {SALES_SOURCES.map((source) => (
                <View key={source.url}>
                  <Text style={type.bodyStrong}>{source.title}</Text>
                  <Text selectable style={type.small}>{source.url}</Text>
                </View>
              ))}
              <Text style={type.small}>Kaynak incelemesi: {SALES_REVIEW_DATE} · Eczacı onayı bekleniyor.</Text>
            </View>
          ) : null}
          <Button label={run.step === 0 ? 'Görüşmeye devam et' : run.caseIndex === SALES_CASES.length - 1 ? 'Sonucu gör' : 'Sıradaki görüşme'}
            onPress={() => { setDeep(false); dispatch({ type: 'next', caseIndex: run.caseIndex, step: run.step }); }} />
        </View>
      ) : null}
    </Screen>
  );
}
function Notice() {
  return <View style={styles.notice} accessibilityRole="alert"><Text style={type.small}>Satış Akademisi · Kurgusal, onaysız iletişim alıştırması; tedavi veya satış talimatı değildir.</Text></View>;
}
const styles = StyleSheet.create({
  notice: { borderLeftWidth: 4, borderLeftColor: colors.attention, paddingLeft: 12 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.xs },
  segments: { flexDirection: 'row', gap: 4 },
  segment: { flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.foil },
  active: { backgroundColor: colors.ink },
  block: { marginTop: space.sm },
  title: { marginTop: 4 },
  quote: { marginTop: space.md, borderLeftWidth: 4, borderLeftColor: colors.ink, paddingLeft: 12, gap: 4 },
  actions: { marginTop: space.sm, gap: space.xs },
  feedback: { marginTop: space.md, borderTopWidth: 2, borderTopColor: colors.edge, paddingTop: space.sm, gap: space.xs },
  review: { paddingVertical: space.sm, borderBottomWidth: 1, borderColor: colors.edge, gap: 4 },
});
