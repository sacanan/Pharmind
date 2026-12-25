import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../../ui/Button';
import { colors, fonts, space, type } from '../../ui/theme';
import { HUB_SECTIONS, type HubEntry, type HubModule } from '../lab-hub';
import { NoticeBar } from './Parts';

interface Props {
  onOpen: (id: HubModule) => void;
  onExit: () => void;
}

/** Isolated navigation surface. No changes to the production router or data. */
export function LabHub({ onOpen, onExit }: Props) {
  const { width } = useWindowDimensions();
  const wide = width >= 1000;
  return (
    <SafeAreaView style={styles.root}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.shell, wide && styles.shellWide]}>
          <View style={styles.header}>
            <Text style={styles.brand} accessibilityRole="header">Pharmind</Text>
            <Text style={styles.lab}>LAB</Text>
          </View>
          <NoticeBar />
          <Text style={type.title} accessibilityRole="header">Bugün ne öğrenelim?</Text>
          <Text style={[type.body, styles.intro]}>Bilgini oyna, keşfet ve eczanede uygulamayı dene.</Text>
          <View style={[styles.sections, wide && styles.sectionsWide]}>
            {HUB_SECTIONS.map((section) => (
              <View key={section.title} style={[styles.section, wide && styles.sectionWide]}>
                <View style={styles.sectionHeading}>
                  <Text style={type.question} accessibilityRole="header">{section.title}</Text>
                  <Text style={type.small}>{section.subtitle}</Text>
                </View>
                {section.modules.map((entry) => (
                  <ModuleRow key={entry.id} entry={entry} onPress={() => onOpen(entry.id)} />
                ))}
              </View>
            ))}
          </View>
          <View style={styles.footer}>
            <Text style={[type.small, styles.footerCopy]}>Denemelerin bu Lab oturumu dışında saklanmaz. Gerçek öğrenme kaydı veya ustalık puanı oluşturulmaz.</Text>
            <Button label="Lab’ı kapat" variant="text" onPress={onExit} />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function ModuleRow({ entry, onPress }: { entry: HubEntry; onPress: () => void }) {
  const [focused, setFocused] = useState(false);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={entry.title}
      accessibilityHint={`${entry.format}. ${entry.description}`}
      onPress={onPress} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
      style={({ pressed }) => [styles.module, pressed && styles.pressed, focused && styles.focus]}>
      <View style={styles.moduleText}>
        <Text style={type.heading}>{entry.title}</Text>
        <Text style={type.body}>{entry.description}</Text>
        <Text style={type.small}>{entry.format}</Text>
      </View>
      <Text style={styles.arrow} accessible={false}>›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.paper },
  scroll: { flexGrow: 1 },
  shell: { width: '100%', maxWidth: 580, alignSelf: 'center', paddingHorizontal: space.md, paddingTop: space.md, paddingBottom: space.xl },
  shellWide: { maxWidth: 1160, paddingHorizontal: space.lg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderBottomWidth: 2, borderColor: colors.ink, paddingBottom: space.xs, marginBottom: space.md },
  brand: { fontFamily: fonts.heavy, fontSize: 24, lineHeight: 30, color: colors.ink },
  lab: { fontFamily: fonts.bold, fontSize: 14, lineHeight: 20, color: colors.inkSoft, letterSpacing: 1.4 },
  intro: { marginTop: space.xs },
  sections: { marginTop: space.lg, gap: space.lg },
  sectionsWide: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md },
  section: { minWidth: 0 },
  sectionWide: { flex: 1 },
  sectionHeading: { borderTopWidth: 3, borderColor: colors.ink, paddingTop: space.sm, paddingBottom: space.xs, gap: 4 },
  module: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.xs, minHeight: 64, borderBottomWidth: 1, borderColor: colors.edge, paddingVertical: space.sm },
  moduleText: { flex: 1, minWidth: 0, gap: 4 },
  arrow: { fontFamily: fonts.bold, fontSize: 28, color: colors.ink, lineHeight: 32 },
  pressed: { opacity: 0.65 },
  focus: { outlineWidth: 3, outlineColor: colors.ink, outlineOffset: 2, outlineStyle: 'solid' },
  footer: { borderTopWidth: 1, borderColor: colors.edge, marginTop: space.xl, paddingTop: space.sm, flexDirection: 'row', alignItems: 'center', gap: space.xs },
  footerCopy: { flex: 1, minWidth: 0 },
});
