import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { fonts } from '../../ui/theme';
import { HUB_SECTIONS, type HubEntry, type HubModule, type HubSection } from '../lab-hub';
import { LAB_THEMES, getLabTheme, type LabTheme, type LabThemeId } from '../lab-themes';
import { HERO_ART, LAB_ICONS, type LabIconName } from '../lab-art';
import { LAB_NOTICE } from '../lab-content';

interface Props {
  themeId: LabThemeId;
  onTheme: (id: LabThemeId) => void;
  section: HubSection['title'];
  onSection: (section: HubSection['title']) => void;
  onOpen: (id: HubModule) => void;
  onExit: () => void;
}
const TAB_ICONS: Record<HubSection['title'], LabIconName> = {
  Oyna: 'gamepad-2', Keşfet: 'book-open', Ustalaş: 'layers',
};
const MODULE_ICONS: Record<HubModule, LabIconName> = {
  mini: 'gamepad-2', box: 'box', duel: 'scale', dermo: 'flask-conical',
  bonus: 'lightbulb', counter: 'messages-square', sales: 'layers',
};

function Icon({ name, color, size = 24 }: { name: LabIconName; color: string; size?: number }) {
  return <Image source={{ uri: LAB_ICONS[name] }} resizeMode="contain" accessible={false}
    importantForAccessibility="no" style={{ width: size, height: size, tintColor: color }} />;
}

export function LabHub({ themeId, onTheme, section, onSection, onOpen, onExit }: Props) {
  const theme = getLabTheme(themeId);
  const [selecting, setSelecting] = useState(false);
  const { width, fontScale } = useWindowDimensions();
  const narrow = width < 360 || fontScale > 1.2;
  const coralTiles = theme.tile && !narrow;
  const current = HUB_SECTIONS.find(item => item.title === section) ?? HUB_SECTIONS[0];
  const [hero, ...other] = current.modules;
  const isPlay = section === 'Oyna';

  return (
    <SafeAreaView style={[styles.root, { backgroundColor: theme.background }]} testID="lab-theme-hub">
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.shell, narrow && styles.shellNarrow]}>
          <View style={[styles.header, { borderBottomColor: theme.ink }]}>
            <Text style={[styles.brand, { color: theme.ink }]} accessibilityRole="header">Pharmind</Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Tema seç"
              accessibilityState={{ expanded: selecting }} onPress={() => setSelecting(!selecting)}
              style={({ pressed }) => [styles.themeButton, { borderColor: theme.edge }, pressed && styles.pressed]}>
              <Icon name="palette" color={theme.accentInk} size={20} />
              <Text style={[styles.smallBold, { color: theme.accentInk }]}>Tema</Text>
            </Pressable>
          </View>
          {selecting ? (
            <View style={[styles.picker, { backgroundColor: theme.surface, borderColor: theme.edge }]} accessibilityRole="radiogroup">
              <Text style={[styles.heading, { color: theme.ink }]}>Görünüm</Text>
              {LAB_THEMES.map(option => {
                const selected = option.id === themeId;
                return (
                  <Pressable key={option.id} accessibilityRole="radio" accessibilityLabel={option.name}
                    accessibilityState={{ checked: selected }} onPress={() => { onTheme(option.id); setSelecting(false); }}
                    style={({ pressed }) => [styles.themeOption, { borderColor: selected ? theme.accentInk : theme.edge }, pressed && styles.pressed]}>
                    <View style={[styles.swatch, { backgroundColor: option.hero, borderColor: option.edge }]}>
                      <View style={[styles.swatchAccent, { backgroundColor: option.actionBackground }]} />
                    </View>
                    <Text style={[styles.bodyBold, { color: theme.ink, flex: 1 }]}>{option.name}</Text>
                    {selected ? <Icon name="check" color={theme.accentInk} size={22} /> : null}
                  </Pressable>
                );
              })}
            </View>
          ) : null}
          <View style={[styles.notice, { borderLeftColor: theme.accentInk }]} accessibilityRole="alert">
            <Text style={[styles.small, { color: theme.muted }]}>{LAB_NOTICE}</Text>
          </View>
          <Text style={[styles.title, { color: theme.ink }]} accessibilityRole="header">
            {isPlay ? 'Bugün ne öğrenelim?' : section}
          </Text>
          <Text style={[styles.body, { color: theme.muted, marginTop: 4, marginBottom: 18 }]}>
            {isPlay ? 'Bilgini oyna, keşfet ve eczanede uygulamayı dene.' : current.subtitle}
          </Text>
          {isPlay && hero ? (
            <>
              <Hero entry={hero} theme={theme} stacked={narrow} onPress={() => onOpen(hero.id)} />
              <Text style={[styles.subheading, { color: theme.ink }]} accessibilityRole="header">Diğer oyunlar</Text>
              <View style={[styles.moduleList, coralTiles && styles.moduleTiles]}>
                {other.map(entry => <ModuleCard key={entry.id} theme={theme} entry={entry}
                  tile={coralTiles} onPress={() => onOpen(entry.id)} />)}
              </View>
            </>
          ) : (
            <View style={styles.moduleList}>
              {current.modules.map(entry => <ModuleCard key={entry.id} theme={theme} entry={entry}
                tile={false} onPress={() => onOpen(entry.id)} />)}
            </View>
          )}
          <View style={[styles.footer, { borderTopColor: theme.edge }]}>
            <Text style={[styles.small, { color: theme.muted, flexShrink: 1 }]}>
              Denemelerin bu Lab oturumu dışında saklanmaz.
            </Text>
            <Pressable accessibilityRole="button" accessibilityLabel="Lab’ı kapat" onPress={onExit}
              style={({ pressed }) => [styles.close, pressed && styles.pressed]}>
              <Text style={[styles.smallBold, { color: theme.accentInk }]}>Lab’ı kapat</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
      <View style={[styles.tabBar, { backgroundColor: theme.surface, borderTopColor: theme.edge }]} accessibilityRole="tablist">
        <View style={styles.tabInner}>
          {HUB_SECTIONS.map(item => {
            const active = item.title === section;
            return (
              <Pressable key={item.title} accessibilityRole="tab" accessibilityLabel={item.title}
                accessibilityState={{ selected: active }} onPress={() => onSection(item.title)}
                style={({ pressed }) => [styles.tab, { backgroundColor: active ? theme.soft : theme.surface },
                  pressed && styles.pressed]}>
                <Icon name={TAB_ICONS[item.title]} color={active ? theme.accentInk : theme.ink} size={25} />
                <Text style={[styles.smallBold, { color: active ? theme.accentInk : theme.ink }]}>{item.title}</Text>
                <View style={[styles.indicator, { backgroundColor: active ? theme.accentInk : 'transparent' }]} />
              </Pressable>
            );
          })}
        </View>
      </View>
    </SafeAreaView>
  );
}

function Hero({ entry, theme, stacked, onPress }: { entry: HubEntry; theme: LabTheme; stacked: boolean; onPress: () => void }) {
  const [focused, setFocused] = useState(false);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={entry.title}
      accessibilityHint={entry.format + '. ' + entry.description} onPress={onPress}
      onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
      style={({ pressed }) => [styles.hero, { backgroundColor: theme.hero, borderColor: focused ? theme.accentInk : theme.hero },
        pressed && styles.pressed]}>
      <View style={[styles.heroContent, stacked && styles.heroStacked]}>
        <View style={styles.heroCopy}>
          <Text style={[styles.heroTitle, { color: theme.heroInk }]}>{entry.title}</Text>
          <Text style={[styles.body, { color: theme.heroMuted, marginTop: 8 }]}>{entry.description}</Text>
          <Text style={[styles.smallBold, { color: theme.heroInk, marginTop: 10 }]}>{entry.format}</Text>
        </View>
        <Image source={{ uri: HERO_ART }} accessible={false} importantForAccessibility="no" resizeMode="contain"
          style={[styles.heroImage, stacked && styles.heroImageSmall]} />
      </View>
      <View style={[styles.heroAction, { backgroundColor: theme.heroAction, borderRadius: theme.radius }]}>
        <Text style={[styles.bodyBold, { color: theme.heroActionInk }]}>Başla</Text>
        <Icon name="arrow-right" color={theme.heroActionInk} size={24} />
      </View>
    </Pressable>
  );
}

function ModuleCard({ entry, theme, tile, onPress }: { entry: HubEntry; theme: LabTheme; tile: boolean; onPress: () => void }) {
  const [focused, setFocused] = useState(false);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={entry.title}
      accessibilityHint={entry.format + '. ' + entry.description} onPress={onPress}
      onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
      style={({ pressed }) => [styles.module, tile && styles.moduleTile, { backgroundColor: theme.surface,
        borderColor: focused ? theme.accentInk : theme.edge }, pressed && styles.pressed]}>
      <View style={[styles.iconBox, { backgroundColor: entry.id === 'duel' ? theme.highlight : theme.soft }]}>
        <Icon name={MODULE_ICONS[entry.id]} color={theme.ink} size={32} />
      </View>
      <View style={styles.moduleCopy}>
        <Text style={[styles.heading, { color: theme.ink }]}>{entry.title}</Text>
        <Text style={[styles.small, { color: theme.muted }]}>{entry.description}</Text>
        <Text style={[styles.smallBold, { color: theme.accentInk }]}>{entry.format}</Text>
      </View>
      {!tile ? <Icon name="chevron-right" color={theme.accentInk} size={22} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { flexGrow: 1 },
  shell: { width: '100%', maxWidth: 620, alignSelf: 'center', paddingHorizontal: 18, paddingTop: 12, paddingBottom: 16 },
  shellNarrow: { paddingHorizontal: 12 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12,
    borderBottomWidth: 1, paddingBottom: 10, marginBottom: 12 },
  brand: { fontFamily: fonts.heavy, fontSize: 28, lineHeight: 37, letterSpacing: -0.8, flexShrink: 1 },
  themeButton: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, minHeight: 48,
    borderRadius: 12, borderWidth: 1 },
  picker: { padding: 12, borderWidth: 1, borderRadius: 16, gap: 8, marginBottom: 12 },
  themeOption: { minHeight: 52, borderRadius: 10, borderWidth: 2, padding: 8, flexDirection: 'row', alignItems: 'center', gap: 10 },
  swatch: { height: 30, width: 38, borderRadius: 7, borderWidth: 1, overflow: 'hidden', justifyContent: 'flex-end' },
  swatchAccent: { height: 12 },
  notice: { borderLeftWidth: 3, paddingLeft: 9, marginBottom: 16 },
  title: { fontFamily: fonts.heavy, fontSize: 33, lineHeight: 38, letterSpacing: -0.9 },
  subheading: { fontFamily: fonts.heavy, fontSize: 23, lineHeight: 29, letterSpacing: -0.35, marginTop: 20, marginBottom: 10 },
  heading: { fontFamily: fonts.bold, fontSize: 19, lineHeight: 24, letterSpacing: -0.2 },
  heroTitle: { fontFamily: fonts.heavy, fontSize: 25, lineHeight: 29, letterSpacing: -0.6 },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 22 },
  bodyBold: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 23 },
  small: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 20 },
  smallBold: { fontFamily: fonts.bold, fontSize: 14, lineHeight: 20 },
  hero: { padding: 14, borderRadius: 22, borderWidth: 2 },
  heroContent: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  heroStacked: { flexDirection: 'column', alignItems: 'stretch' },
  heroCopy: { flex: 1, minWidth: 0 },
  heroImage: { width: '42%', height: 148 },
  heroImageSmall: { width: '100%', height: 118 },
  heroAction: { minHeight: 52, marginTop: 12, paddingHorizontal: 16, flexDirection: 'row', gap: 12, alignItems: 'center', justifyContent: 'center' },
  moduleList: { gap: 10 },
  moduleTiles: { flexDirection: 'row', alignItems: 'stretch' },
  module: { borderWidth: 1, borderRadius: 15, padding: 12, gap: 12, alignItems: 'center', flexDirection: 'row', minHeight: 88 },
  moduleTile: { flex: 1, minWidth: 0, alignItems: 'stretch', flexDirection: 'column' },
  moduleCopy: { flex: 1, minWidth: 0, gap: 3 },
  iconBox: { width: 58, height: 58, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.75 },
  footer: { borderTopWidth: 1, marginTop: 18, paddingTop: 8, flexDirection: 'row', alignItems: 'center', gap: 12 },
  close: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 6 },
  tabBar: { borderTopWidth: 1 },
  tabInner: { width: '100%', maxWidth: 620, alignSelf: 'center', flexDirection: 'row', padding: 6, gap: 4 },
  tab: { flex: 1, minWidth: 0, minHeight: 60, paddingVertical: 5, paddingHorizontal: 2, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center', gap: 3 },
  indicator: { height: 3, width: 30, borderRadius: 2 },
});
