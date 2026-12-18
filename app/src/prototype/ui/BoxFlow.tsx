import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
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
import { FeedbackPanel, NoticeBar } from './Parts';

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

  const restart = () => {
    setStage('play');
    setRound(0);
    setPhase('choose');
    setSelected(null);
    setSides({ A: 'front', B: 'front' });
    setResults([]);
    setAskedLabel(false);
    setAskedUse(false);
  };

  if (stage === 'result') {
    const right = results.filter(Boolean).length;
    return (
      <Screen>
        <NoticeBar />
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
    setPhase('choose');
    setSelected(null);
  };

  const onFeedbackNext = () => {
    // Son tur (eksik bilgiyi bul) cevaptan sonra danışana sorma adımına geçer.
    if (isLastRound) setPhase('ask');
    else advance();
  };

  return (
    <Screen>
      <NoticeBar />
      <DemoBar />
      <Text style={type.small} accessibilityLabel={`Tur ${round + 1} / ${BOX_ROUNDS.length}`}>
        Tur {round + 1} / {BOX_ROUNDS.length}
      </Text>
      <View style={styles.quote}>
        <Text style={type.small}>Tezgâhta</Text>
        <Text style={type.body}>“{COUNTER_QUOTE}”</Text>
      </View>

      <View style={styles.boxes}>
        {BOXES.map((box) => (
          <BoxCard
            key={box.id}
            box={box}
            side={sides[box.id]}
            onFlip={() => setSides((s) => ({ ...s, [box.id]: flip(s[box.id]) }))}
          />
        ))}
      </View>

      <Text style={[type.question, styles.gap]} accessibilityRole="header">
        {current.title}
      </Text>
      <Text style={[type.body, styles.gapSm]}>{current.prompt}</Text>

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
      <Text style={type.bodyStrong}>{BOX_NOTICE}</Text>
    </View>
  );
}

function BoxCard({ box, side, onFlip }: { box: LabelBox; side: Side; onFlip: () => void }) {
  const front = side === 'front';
  return (
    <View style={styles.card} accessibilityLiveRegion="polite">
      <Text style={type.small}>{front ? 'Ön yüz' : 'Arka etiket'} · KURGUSAL DEMO</Text>
      {front ? (
        <Text style={type.heading}>
          {box.id} · {box.title} · {tl(box.price)}
        </Text>
      ) : (
        <View style={styles.back}>
          {backLines(box).map((line) => (
            <Text key={line} style={type.body}>
              {line}
            </Text>
          ))}
        </View>
      )}
      <Button
        variant="secondary"
        label={front ? `${box.id} kutusunu çevir` : `${box.id} kutusunu ön yüze çevir`}
        onPress={onFlip}
      />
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
  quote: { marginTop: space.sm, gap: 4 },
  boxes: { marginTop: space.md, gap: space.sm },
  card: {
    borderWidth: 2,
    borderColor: colors.edge,
    borderRadius: 4,
    padding: 12,
    gap: space.xs,
  },
  back: { gap: 4 },
  list: { gap: 12, marginTop: space.sm },
  ask: { marginTop: space.md, gap: space.xs },
  sum: { gap: space.xs, marginTop: space.xs },
});
