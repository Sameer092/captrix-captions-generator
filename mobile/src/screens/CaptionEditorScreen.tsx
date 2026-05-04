import React from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import Button from '@/components/Button';
import { colors, radius, spacing } from '@/config/theme';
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

export default function CaptionEditorScreen() {
  const nav = useNavigation<Nav>();
  const project = useProjectStore((s) => s.current);
  const updateSegment = useProjectStore((s) => s.updateSegment);

  if (!project) {
    return (
      <SafeAreaView style={styles.root}>
        <Text style={styles.empty}>No project loaded.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.root} edges={['bottom']}>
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
          </View>
        )}
        ListFooterComponent={
          <View style={{ marginTop: spacing.lg, gap: spacing.sm }}>
            <Button
              title="Preview with captions"
              onPress={() => {
                saveProject(project).catch(() => {});
                nav.navigate('Preview');
              }}
            />
            <Button
              title="Skip to export"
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
  empty: { color: colors.textMuted, padding: spacing.lg },
  title: { color: colors.text, fontSize: 20, fontWeight: '800' },
  meta: { color: colors.textMuted, marginTop: 2 },
  helper: { color: colors.textFaint, marginTop: spacing.xs, fontSize: 12 },
  row: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  time: { color: colors.accent, fontSize: 12, marginBottom: 6 },
  input: { color: colors.text, fontSize: 15, minHeight: 40 },
});
