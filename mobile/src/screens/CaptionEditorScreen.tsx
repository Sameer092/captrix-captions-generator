import React from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import Button from '@/components/Button';
import AuroraBackground from '@/components/ui/AuroraBackground';
import { colors, fonts, radius, spacing } from '@/config/theme';
import { useProjectStore } from '@/store/projectStore';
import type { RootStackParamList } from '@/navigation/RootNavigator';
import { saveProject } from '@/services/firestore';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Editor'>;

const fmt = (ms: number) => {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, '0')}`;
};

const POS_OPTIONS: Array<{
  key: 'top' | 'middle' | 'bottom' | null;
  label: string;
}> = [
  { key: null, label: 'Default' },
  { key: 'top', label: 'Top' },
  { key: 'middle', label: 'Middle' },
  { key: 'bottom', label: 'Bottom' },
];

export default function CaptionEditorScreen() {
  const nav = useNavigation<Nav>();
  const project = useProjectStore((s) => s.current);
  const updateSegment = useProjectStore((s) => s.updateSegment);
  const setSegmentPosition = useProjectStore((s) => s.setSegmentPosition);

  if (!project) {
    return (
      <SafeAreaView style={styles.root}>
        <Text style={styles.empty}>No project loaded.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.root} edges={['bottom']}>
      <AuroraBackground />
      <FlatList
        contentContainerStyle={{ padding: spacing.md, gap: spacing.sm }}
        data={project.segments}
        keyExtractor={(s) => s.id}
        ListHeaderComponent={
          <View style={{ marginBottom: spacing.sm }}>
            <Text style={styles.title}>{project.title}</Text>
            <Text style={styles.meta}>
              {project.segments.length} segments · {fmt(project.durationMs)} ·{' '}
              {project.language ?? 'auto'}
            </Text>
            <Text style={styles.helper}>
              Tap any caption to edit the text. Adjustments are saved
              automatically.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.time}>
              {fmt(item.startMs)} – {fmt(item.endMs)}
            </Text>
            <TextInput
              style={styles.input}
              value={item.text}
              onChangeText={(t) => updateSegment(item.id, { text: t })}
              multiline
            />
            <View style={styles.posRow}>
              <Text style={styles.posLabel}>Position</Text>
              {POS_OPTIONS.map((p) => {
                const active = (item.position ?? null) === p.key;
                return (
                  <Pressable
                    key={p.label}
                    onPress={() => setSegmentPosition(item.id, p.key)}
                    style={[
                      styles.posChip,
                      active && styles.posChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.posChipText,
                        active && styles.posChipTextActive,
                      ]}
                    >
                      {p.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}
        ListFooterComponent={
          <View style={{ marginTop: spacing.lg, gap: spacing.sm }}>
            <Button
              title="Preview with captions"
              icon="eye-outline"
              onPress={() => {
                saveProject(project).catch(() => {});
                nav.navigate('Preview');
              }}
            />
            <Button
              title="Skip to export"
              icon="arrow-forward"
              variant="secondary"
              onPress={() => nav.navigate('Export')}
            />
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  empty: { color: colors.textMuted, fontFamily: fonts.body, padding: spacing.lg },
  title: { color: colors.text, fontFamily: fonts.display, fontSize: 24 },
  meta: { color: colors.textMuted, fontFamily: fonts.body, marginTop: 2 },
  helper: {
    color: colors.textFaint,
    fontFamily: fonts.body,
    marginTop: spacing.xs,
    fontSize: 12,
  },
  row: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  time: {
    color: colors.accent,
    fontFamily: fonts.heading,
    fontSize: 12,
    marginBottom: 6,
  },
  input: {
    color: colors.text,
    fontFamily: fonts.body,
    fontSize: 15,
    minHeight: 40,
  },
  posRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: spacing.sm,
    alignItems: 'center',
  },
  posLabel: {
    color: colors.textMuted,
    fontFamily: fonts.heading,
    fontSize: 11,
    fontWeight: '700',
    marginRight: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  posChip: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.bgElevated,
  },
  posChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  posChipText: {
    color: colors.textMuted,
    fontFamily: fonts.heading,
    fontSize: 11,
    fontWeight: '700',
  },
  posChipTextActive: { color: '#fff' },
});
