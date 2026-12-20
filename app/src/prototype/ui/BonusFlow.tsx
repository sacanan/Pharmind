import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from '../../ui/Button';
import { Screen } from '../../ui/Screen';
import { colors, space, type } from '../../ui/theme';
import { BONUS_CARDS, BONUS_CATEGORIES, BONUS_REVIEW_DATE, type BonusCard } from '../bonus-content';
import { bonusList, toggleBonusSaved, type BonusFilter } from '../bonus-engine';

const FILTERS: readonly BonusFilter[] = ['Tümü', ...BONUS_CATEGORIES, 'Okuma listem'];

export function BonusFlow({ onExit }: { onExit: () => void }) {
  const [filter, setFilter] = useState<BonusFilter>('Tümü');
  const [saved, setSaved] = useState<readonly string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [deep, setDeep] = useState(false);
  const card = BONUS_CARDS.find((entry) => entry.id === selected);
  const list = bonusList(filter, saved);
  const open = (id: string) => { setDeep(false); setSelected(id); };
  const back = () => { setDeep(false); setSelected(null); };

  if (card) {
    const isSaved = saved.includes(card.id);
    return (
      <Screen key={card.id}>
        <Notice />
        <View style={styles.top}>
          <Button label="Listeye dön" variant="text" onPress={back} />
          <Button label="Kapat" variant="text" onPress={onExit} />
        </View>
        <Text style={type.small}>{card.category}</Text>
        <Text style={[type.question, styles.title]} accessibilityRole="header">{card.title}</Text>
        <Text style={[type.body, styles.block]}>{card.summary}</Text>
        <View style={styles.practice}>
          <Text style={type.heading}>Tezgâhta işine yarar</Text>
          <Text style={type.body}>{card.practice}</Text>
        </View>
        <View style={styles.caution}>
          <Text style={type.bodyStrong}>Karıştırma</Text>
          <Text style={type.body}>{card.caution}</Text>
        </View>
        <View style={styles.actions}>
          <Button label={deep ? 'Derinleş’i kapat' : 'Derinleş ve kaynaklar'} variant="secondary" onPress={() => setDeep((d) => !d)} />
          {deep ? (
            <View style={styles.deep}>
              <Text style={type.body}>{card.deep}</Text>
              {card.sources.map((s) => (
                <View key={s.url}>
                  <Text style={type.bodyStrong}>{s.title}</Text>
                  <Text selectable style={type.small}>{s.url}</Text>
                </View>
              ))}
              <Text style={type.small}>Kaynak incelemesi: {BONUS_REVIEW_DATE} · Eczacı onayı bekleniyor.</Text>
            </View>
          ) : null}
          <Button label={isSaved ? 'Okuma listemden çıkar' : 'Okuma listeme ekle'} onPress={() => setSaved((prev) => toggleBonusSaved(prev, card.id))} />
          <Text style={type.small}>Okuma listesi yalnızca bu Lab oturumunda saklanır.</Text>
        </View>
      </Screen>
    );
  }

  return (
    <Screen key="bonus-list">
      <Notice />
      <View style={styles.top}><Text style={type.small}>Serbest okuma</Text><Button label="Kapat" variant="text" onPress={onExit} /></View>
      <Text style={type.title} accessibilityRole="header">Bonus Bilgiler</Text>
      <Text style={[type.body, styles.title]}>Bir dakikada öğren, eczanede hatırla.</Text>
      <View style={styles.filters}>
        {[FILTERS.slice(0, 2), FILTERS.slice(2)].map((row, index) => (
          <View key={index} style={styles.filterRow}>
            {row.map((entry) => (
              <Button key={entry} grow label={entry === 'Okuma listem' ? `Okuma listem (${saved.length})` : entry}
                variant={filter === entry ? 'primary' : 'secondary'} onPress={() => setFilter(entry)} />
            ))}
          </View>
        ))}
      </View>
      <Text style={[type.small, styles.block]} accessibilityLiveRegion="polite">{list.length} bilgi</Text>
      {list.length ? list.map((entry) => (
        <CardRow key={entry.id} card={entry} saved={saved.includes(entry.id)} onOpen={() => open(entry.id)} />
      )) : <Text style={[type.body, styles.block]}>Henüz okuma listene bilgi eklemedin.</Text>}
    </Screen>
  );
}

function CardRow({ card, saved, onOpen }: { card: BonusCard; saved: boolean; onOpen: () => void }) {
  const [focused, setFocused] = useState(false);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={card.title}
      onPress={onOpen} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
      style={({ pressed }) => [styles.row, pressed && styles.pressed, focused && styles.focus]}>
      <View style={styles.rowText}>
        <Text style={type.small}>{card.category}{saved ? ' · Listemde' : ''}</Text>
        <Text style={type.heading}>{card.title}</Text>
        <Text style={type.body}>{card.summary}</Text>
      </View>
      <Text style={type.heading}>›</Text>
    </Pressable>
  );
}

function Notice() {
  return <View style={styles.notice} accessibilityRole="alert"><Text style={type.small}>Kaynaklı, onaysız eğitim taslakları. Tıbbi karar için ürünün güncel KÜB/KT bilgisi esas alınır.</Text></View>;
}

const styles = StyleSheet.create({
  notice: { borderLeftWidth: 4, borderLeftColor: colors.attention, paddingLeft: 12 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.xs },
  title: { marginTop: space.xs },
  block: { marginTop: space.md },
  filters: { marginTop: space.sm, gap: space.xs },
  filterRow: { flexDirection: 'row', gap: space.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingVertical: space.sm, borderBottomWidth: 1, borderColor: colors.edge, minHeight: 56 },
  rowText: { flex: 1, minWidth: 0, gap: 4 },
  pressed: { opacity: 0.7 },
  focus: { outlineWidth: 3, outlineColor: colors.ink, outlineOffset: 2, outlineStyle: 'solid' },
  practice: { marginTop: space.md, borderLeftWidth: 4, borderLeftColor: colors.ink, paddingLeft: 12, gap: space.xs },
  caution: { marginTop: space.md, borderLeftWidth: 4, borderLeftColor: colors.attention, paddingLeft: 12, gap: space.xs },
  actions: { marginTop: space.md, gap: space.xs },
  deep: { gap: space.xs },
});
