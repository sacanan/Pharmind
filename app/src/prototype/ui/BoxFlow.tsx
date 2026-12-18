import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from '../../ui/Button';
import { Screen } from '../../ui/Screen';
import { colors, space, type } from '../../ui/theme';
import { backLines, flip, mg, tl, type LabelBox, type Side } from '../box-engine';
import {
  ASK_LABEL,
  ASK_USE,
  BOXES,
  BOX_NOTICE,
  BOX_ROUNDS,
  COUNTER_QUOTE,
  COUNTER_SENTENCE,
  HOME_TOTAL,
  NO_VERDICT,
  REPLY_LABEL,
  REPLY_USE,
} from '../box-content';
import { AnswerButton } from './ChoiceView';
import { FeedbackPanel } from './Parts';

type Stage = 'play' | 'result';
type Phase = 'choose' | 'feedback' | 'ask';

interface Props {
  /** Lab ana akışına döner; gerçek uygulamaya gezinti yoktur. */
  onExit: () => void;
}

/**
 * Kutuyu Çevir: üç turlu etiket okuma alıştırması. Durum yalnızca bu bileşenin belleğindedir.
 * Animasyon yoktur: kutu çevirme anlık yüz değişimidir (azaltılmış hareket tercihi zaten karşılanır).
 */
export function BoxFlow({ onExit }: Props) {
  const [stage, setStage] = useState<Stage>('play');
  const [round, setRound] = useState(0);
  const [phase, setPhase] = useState<Phase>('choose');
  const [selected, setSelected] = useState<number | null>(null);
  const [sides, setSides] = useState<Record<string, Side>>({ A: 'front', B: 'front' });
  const [results, setResults] = useState<boolean[]>([]);
  const [askedLabel, setAskedLabel] = useState(false);
  const [askedUse, setAskedUse] = useState(false);
  const [showBoxes, setShowBoxes] = useState(true);

  const restart = () => {
    setStage('play');
    setRound(0);
    setPhase('choose');
    setSelected(null);
    setSides({ A: 'front', B: 'front' });
    setResults([]);
    setAskedLabel(false);
    setAskedUse(false);
    setShowBoxes(true);
  };

  if (stage === 'result') {
    const right = results.filter(Boolean).length;
    return (
      <Screen key="result">
        <DemoBar />
        <Text style={type.title} accessibilityRole="header">
          Kutuyu Çevir bitti
        </Text>
        <Text style={[type.heading, styles.gap]}>
          {results.length} turun {right} tanesini doğru yanıtladın.
        </Text>
        <Text style={[type.heading, styles.gap]}>Danışana söylenecek cümle</Text>
        <Text style={type.body}>“{COUNTER_SENTENCE}”</Text>
        <Text style={[type.small, styles.gap]}>{NO_VERDICT}</Text>
        <Text style={[type.small, styles.gap]}>Hiçbir ilerleme, puan veya kayıt saklanmadı.</Text>
        <View style={styles.actions}>
          <Button label="Tekrar oyna" onPress={restart} />
          <Button label="Lab girişine dön" variant="secondary" onPress={onExit} />
        </View>
      </Screen>
    );
  }

  const current = BOX_ROUNDS[round];
  const isLastRound = round === BOX_ROUNDS.length - 1;
  const answered = selected !== null;
  const chosen = answered ? current.options[selected] : null;

  const choose = (i: number) => {
    if (answered) return;
    setSelected(i);
    setPhase('feedback');
    setResults((r) => [...r, current.options[i].correct]);
  };

  const advance = () => {
    if (isLastRound) {
      setStage('result');
      return;
    }
    setRound(round + 1);
    setShowBoxes(false);
    setPhase('choose');
    setSelected(null);
  };

  const onFeedbackNext = () => {
    // Son tur (eksik bilgiyi bul) cevaptan sonra danışana sorma adımına geçer.
    if (isLastRound) setPhase('ask');
    else advance();
  };

  return (
    <Screen key={round}>
      <DemoBar />
      <View style={styles.progress}>
        <Text style={type.small} accessibilityLabel={`Tur ${round + 1} / ${BOX_ROUNDS.length}`}>
          Tur {round + 1} / {BOX_ROUNDS.length}
        </Text>
        <View style={styles.segments} accessible={false}>
          {BOX_ROUNDS.map((item, i) => (
            <View key={item.id} style={[styles.segment, i <= round && styles.segmentActive]} />
          ))}
        </View>
      </View>
      {round === 0 ? (
        <View style={styles.quote}>
          <Text style={type.body}>“{COUNTER_QUOTE}”</Text>
        </View>
      ) : null}
      <Text style={[type.question, styles.gap]} accessibilityRole="header">
        {current.title}
      </Text>
      <Text style={[type.body, styles.gapSm]}>{current.prompt}</Text>

      {round > 0 ? (
        <View style={styles.actions}>
          <Button
            variant="secondary"
            label={showBoxes ? 'Etiketleri gizle' : 'Etiketleri tekrar incele'}
            onPress={() => setShowBoxes((value) => !value)}
          />
        </View>
      ) : null}
      {showBoxes ? (
        <View style={[styles.boxes, sides.A === 'front' && sides.B === 'front' && styles.boxesRow]}>
          {BOXES.map((box) => (
            <BoxCard
              key={box.id}
              box={box}
              side={sides[box.id]}
              compact={sides.A === 'front' && sides.B === 'front'}
              onFlip={() => setSides((s) => ({ ...s, [box.id]: flip(s[box.id]) }))}
            />
          ))}
        </View>
      ) : null}

      <View style={styles.list} accessibilityRole="radiogroup">
        {current.options.map((o, i) => (
          <AnswerButton
            key={o.text}
            text={o.text}
            state={!answered ? 'idle' : o.correct ? 'correct' : i === selected ? 'wrong' : 'dim'}
            disabled={answered}
            onPress={() => choose(i)}
          />
        ))}
      </View>

      {chosen && phase === 'feedback' ? (
        <FeedbackPanel
          title={chosen.correct ? 'Doğru' : 'Yanlış'}
          cell={chosen.correct ? 'correct' : 'wrong'}
          explain={chosen.feedback}
          flaggedGuess={false}
          isLast={false}
          onNext={onFeedbackNext}
        />
      ) : null}

      {isLastRound && phase === 'ask' ? (
        <View style={styles.ask}>
          <Text style={type.heading} accessibilityRole="header">
            Eksik bilgiyi iste
          </Text>
          <View style={styles.actions}>
            {!askedLabel ? <Button label={ASK_LABEL} variant="secondary" onPress={() => setAskedLabel(true)} /> : null}
            {!askedUse ? <Button label={ASK_USE} variant="secondary" onPress={() => setAskedUse(true)} /> : null}
          </View>
          {askedLabel ? <Text style={type.body}>Danışan: “{REPLY_LABEL}”</Text> : null}
          {askedUse ? <Text style={type.body}>Danışan: “{REPLY_USE}”</Text> : null}
          {askedLabel && askedUse ? (
            <View accessibilityLiveRegion="polite" style={styles.sum}>
              <Text style={type.bodyStrong}>
                Günlük toplam B6: {HOME_TOTAL.parts.join(' + ')} = {mg(HOME_TOTAL.total)}
              </Text>
              <Text style={type.small}>{NO_VERDICT}</Text>
              <View style={styles.actions}>
                <Button label="Sonucu gör" onPress={advance} />
              </View>
            </View>
          ) : (
            <Text style={type.small}>Toplamı hesaplamak için iki bilgiyi de iste.</Text>
          )}
        </View>
      ) : null}

      <View style={styles.actions}>
        <Button variant="text" label="Kapat" onPress={onExit} />
      </View>
    </Screen>
  );
}

function DemoBar() {
  return (
    <View style={styles.demo} accessibilityRole="alert">
      <Text style={type.small}>{BOX_NOTICE} Onaysız; tıbbi bilgi olarak kullanılmaz.</Text>
    </View>
  );
}

function BoxCard({ box, side, compact, onFlip }: { box: LabelBox; side: Side; compact: boolean; onFlip: () => void }) {
  const front = side === 'front';
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.card, compact && styles.cardCompact]} accessibilityLiveRegion="polite">
      <View style={styles.packageBand}><Text style={type.small}>{front ? 'Ön yüz' : 'Arka etiket'} · {box.id}</Text></View>
      {front ? (
        <View style={styles.front}>
          <Text style={type.bodyStrong}>
            {box.id} · {box.title} · {tl(box.price)}
          </Text>
          <Text style={type.small}>{box.tablets.reduce((sum, tablet) => sum + tablet.count, 0)} tablet</Text>
        </View>
      ) : (
        <View style={styles.back}>
          {backLines(box).map((line) => (
            <Text key={line} style={type.body}>
              {line}
            </Text>
          ))}
        </View>
      )}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={front ? `${box.id} kutusunu çevir` : `${box.id} kutusunu ön yüze çevir`}
        onPress={onFlip}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={({ pressed }) => [styles.flipButton, pressed && styles.flipPressed, focused && styles.flipFocus]}
      >
        <Text style={type.bodyStrong}>{front ? `${box.id} · Çevir` : 'Ön yüze dön'}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  gap: { marginTop: space.md },
  gapSm: { marginTop: space.xs },
  actions: { marginTop: space.sm, gap: 12 },
  demo: {
    marginBottom: space.sm,
    borderLeftWidth: 4,
    borderLeftColor: colors.attention,
    paddingLeft: 12,
  },
  progress: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  segments: { flex: 1, flexDirection: 'row', gap: 4 },
  segment: { flex: 1, height: 6, backgroundColor: colors.foil, borderRadius: 3 },
  segmentActive: { backgroundColor: colors.ink },
  quote: { marginTop: space.xs },
  boxes: { marginTop: space.sm, gap: space.xs },
  boxesRow: { flexDirection: 'row', alignItems: 'stretch' },
  cardCompact: { flex: 1, minWidth: 0 },
  packageBand: { borderBottomWidth: 1, borderBottomColor: colors.edge, paddingBottom: 4 },
  front: { flexGrow: 1, gap: 4 },
  card: {
    borderWidth: 2,
    borderColor: colors.edge,
    borderRadius: 4,
    padding: 8,
    backgroundColor: colors.paper,
    borderRightWidth: 5,
    borderBottomWidth: 5,
    gap: space.xs,
  },
  flipButton: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 4,
    borderWidth: 2,
    borderColor: colors.ink,
    borderRadius: 4,
  },
  flipPressed: { opacity: 0.75 },
  flipFocus: { outlineWidth: 3, outlineColor: colors.ink, outlineOffset: 2, outlineStyle: 'solid' },
  back: { gap: 4 },
  list: { gap: 12, marginTop: space.sm },
  ask: { marginTop: space.md, gap: space.xs },
  sum: { gap: space.xs, marginTop: space.xs },
});

