import React from 'react';
import { View, Text, TextInput, Pressable, FlatList, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { connect } from 'react-redux';
import { Aurora, Button } from '@components/common';
import colors from '@colors';
import { Black, Bold, Regular } from '@fonts';
import { wp, hp, formatTime } from '@utils/utilities';
import * as ProjectActions from '@store/Project/actions';
import { saveProject, warnIfNotSynced } from '@store/Project/api';

const POSITIONS = [
  { key: null, label: 'Default' },
  { key: 'top', label: 'Top' },
  { key: 'middle', label: 'Middle' },
  { key: 'bottom', label: 'Bottom' },
];

function Editor({ navigation, project, updateSegment, setSegmentPosition }) {
  if (!project) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.empty}>No project loaded.</Text>
      </SafeAreaView>
    );
  }

  const renderItem = ({ item }) => (
    <View style={styles.row}>
      <Text style={styles.time}>
        {formatTime(item.startMs)} – {formatTime(item.endMs)}
      </Text>
      <TextInput
        style={styles.input}
        value={item.text}
        onChangeText={(t) => updateSegment(item.id, { text: t })}
        multiline
        placeholderTextColor={colors.placeholder}
      />
      <View style={styles.posRow}>
        <Text style={styles.posLabel}>Position</Text>
        {POSITIONS.map((p) => {
          const active = (item.position ?? null) === p.key;
          return (
            <Pressable
              key={p.label}
              onPress={() => setSegmentPosition(item.id, p.key)}
              style={[styles.posChip, active && styles.posChipActive]}
            >
              <Text style={[styles.posChipText, active && styles.posChipTextActive]}>{p.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['bottom']}>
      <Aurora />
      <FlatList
        contentContainerStyle={styles.list}
        data={project.segments}
        keyExtractor={(s) => s.id}
        renderItem={renderItem}
        ListHeaderComponent={
          <View style={styles.head}>
            <Text style={styles.title}>{project.title}</Text>
            <Text style={styles.meta}>
              {project.segments.length} segments · {formatTime(project.durationMs)} ·{' '}
              {project.language ?? 'auto'}
            </Text>
            <Text style={styles.helper}>
              Tap any caption to edit the text. Changes apply to the preview and the export.
            </Text>
          </View>
        }
        ListFooterComponent={
          <View style={styles.footer}>
            <Button
              label="Preview with captions"
              icon="eye-outline"
              onPress={() => {
                saveProject(project).then(warnIfNotSynced);
                navigation.navigate('Preview');
              }}
            />
            <Button
              label="Skip to export"
              icon="arrow-forward"
              variant="secondary"
              onPress={() => navigation.navigate('Export')}
            />
          </View>
        }
      />
    </SafeAreaView>
  );
}

const connectState = (state) => ({
  project: state.Project.project.get('current'),
});

export default connect(connectState, { ...ProjectActions })(Editor);

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background
  },
  empty: {
    color: colors.txtSecondary,
    fontFamily: Regular,
    padding: wp(5)
  },
  list: {
    padding: wp(4),
    gap: hp(1.2)
  },
  head: {
    marginBottom: hp(1)
  },
  title: {
    fontFamily: Black,
    fontSize: wp(6),
    color: colors.txtPrimary
  },
  meta: {
    fontFamily: Regular,
    fontSize: wp(3.4),
    color: colors.txtSecondary,
    marginTop: 2
  },
  helper: {
    fontFamily: Regular,
    fontSize: wp(3),
    color: colors.txtTertiary,
    marginTop: hp(0.5)
  },
  row: {
    backgroundColor: colors.surface,
    borderRadius: wp(3.5),
    padding: wp(4),
    borderWidth: 1,
    borderColor: colors.border
  },
  time: {
    fontFamily: Bold,
    fontSize: wp(3),
    color: colors.accent,
    marginBottom: hp(0.8)
  },
  input: {
    fontFamily: Regular,
    fontSize: wp(3.8),
    color: colors.txtPrimary,
    minHeight: hp(5)
  },
  posRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: wp(1.5),
    marginTop: hp(1.2),
    alignItems: 'center'
  },
  posLabel: {
    fontFamily: Bold,
    fontSize: wp(2.8),
    color: colors.txtSecondary,
    marginRight: wp(1),
    textTransform: 'uppercase',
    letterSpacing: 0.5
  },
  posChip: {
    paddingVertical: hp(0.5),
    paddingHorizontal: wp(2.5),
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceElevated
  },
  posChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary
  },
  posChipText: {
    fontFamily: Bold,
    fontSize: wp(2.8),
    color: colors.txtSecondary
  },
  posChipTextActive: {
    color: colors.white
  },
  footer: {
    marginTop: hp(2.4),
    gap: hp(1.2)
  }
});
