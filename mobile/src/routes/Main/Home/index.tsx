import React from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { connect } from 'react-redux';
import { Aurora, Icon } from '@components/common';
import colors, { gradients } from '@colors';
import { Black, Bold, Regular } from '@fonts';
import { wp, hp, getInitials } from '@utils/utilities';

function ActionCard({ icon, tint, title, subtitle, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={[styles.cardIcon, { backgroundColor: `${tint}22` }]}>
        <Icon name={icon} size={wp(5.6)} color={tint} />
      </View>
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.cardSub}>{subtitle}</Text>
    </Pressable>
  );
}

function Home({ navigation, user, project }) {
  const name = user?.displayName || 'creator';
  const resumable = project && user && project.ownerUid === user.uid ? project : null;

  return (
    <SafeAreaView style={styles.safe}>
      <Aurora />
      <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.flex}>
            <Text style={styles.hi}>Hi {name}</Text>
            <Text style={styles.title}>Let's make something</Text>
          </View>
          <Pressable onPress={() => navigation.navigate('Profile')} style={styles.avatar}>
            <Text style={styles.avatarText}>{getInitials(user?.displayName || user?.email)}</Text>
          </Pressable>
        </View>

        <Pressable onPress={() => navigation.navigate('Record')}>
          {({ pressed }) => (
            <LinearGradient
              colors={gradients.brand}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.hero, pressed && styles.pressed]}
            >
              <Text style={styles.heroEyebrow}>NEW PROJECT</Text>
              <Text style={styles.heroTitle}>Record a captioned video</Text>
              <Text style={styles.heroSub}>Film, auto-caption and share — start now.</Text>
              <View style={styles.heroCta}>
                <Text style={styles.heroCtaText}>Open camera</Text>
                <Icon name="arrow-forward" size={wp(4)} color={colors.white} />
              </View>
              <View style={styles.heroGlyph}>
                <Icon name="videocam" size={wp(10)} color="rgba(255,255,255,0.9)" />
              </View>
            </LinearGradient>
          )}
        </Pressable>

        {resumable ? (
          <Pressable
            onPress={() => navigation.navigate('Editor')}
            style={({ pressed }) => [styles.tipCard, pressed && styles.pressed]}
          >
            <View style={styles.tipTitleRow}>
              <Icon name="time-outline" size={wp(4)} color={colors.txtPrimary} />
              <Text style={styles.tipTitle}>Continue last project</Text>
            </View>
            <Text style={styles.tip}>
              {resumable.title} · {resumable.segments.length} captions
            </Text>
          </Pressable>
        ) : null}

        <Text style={styles.sectionLabel}>Quick actions</Text>
        <View style={styles.grid}>
          <ActionCard
            icon="images-outline"
            tint={colors.accent}
            title="Upload from gallery"
            subtitle="Caption an existing video"
            onPress={() => navigation.navigate('Upload')}
          />
        </View>

        <View style={styles.tipCard}>
          <View style={styles.tipTitleRow}>
            <Icon name="bulb-outline" size={wp(4)} color={colors.txtPrimary} />
            <Text style={styles.tipTitle}>Heads up</Text>
          </View>
          <Text style={styles.tip}>
            Captions are generated on your local Mac via Whisper. Make sure the backend is running
            on the same network.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const connectState = (state) => ({
  user: state.Auth.auth.get('user'),
  project: state.Project.project.get('current'),
});

export default connect(connectState)(Home);

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background
  },
  flex: {
    flex: 1
  },
  body: {
    paddingHorizontal: wp(5),
    paddingTop: hp(1.5),
    paddingBottom: hp(4)
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: hp(3)
  },
  hi: {
    fontFamily: Regular,
    fontSize: wp(3.6),
    color: colors.txtSecondary
  },
  title: {
    fontFamily: Black,
    fontSize: wp(6.6),
    color: colors.txtPrimary,
    marginTop: 2
  },
  avatar: {
    width: wp(11),
    height: wp(11),
    borderRadius: wp(5.5),
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center'
  },
  avatarText: {
    fontFamily: Bold,
    fontSize: wp(4.4),
    color: colors.txtPrimary
  },
  hero: {
    borderRadius: wp(6),
    padding: wp(5),
    overflow: 'hidden'
  },
  pressed: {
    opacity: 0.92,
    transform: [{ scale: 0.99 }]
  },
  heroEyebrow: {
    fontFamily: Bold,
    fontSize: wp(2.8),
    letterSpacing: 1.5,
    color: 'rgba(255,255,255,0.85)'
  },
  heroTitle: {
    fontFamily: Black,
    fontSize: wp(6),
    color: colors.white,
    marginTop: hp(1),
    maxWidth: '80%'
  },
  heroSub: {
    fontFamily: Regular,
    fontSize: wp(3.6),
    color: 'rgba(255,255,255,0.85)',
    marginTop: hp(0.6),
    maxWidth: '85%'
  },
  heroCta: {
    marginTop: hp(2.4),
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(1.5),
    backgroundColor: 'rgba(255,255,255,0.18)',
    paddingHorizontal: wp(4),
    paddingVertical: hp(1.2),
    borderRadius: 999
  },
  heroCtaText: {
    fontFamily: Bold,
    fontSize: wp(3.6),
    color: colors.white
  },
  heroGlyph: {
    position: 'absolute',
    right: wp(5),
    top: wp(5)
  },
  sectionLabel: {
    fontFamily: Bold,
    fontSize: wp(3.3),
    letterSpacing: 0.5,
    color: colors.txtSecondary,
    marginTop: hp(3),
    marginBottom: hp(1.6)
  },
  grid: {
    flexDirection: 'row',
    gap: wp(4)
  },
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: wp(4.5),
    padding: wp(4),
    borderWidth: 1,
    borderColor: colors.border
  },
  cardIcon: {
    width: wp(11),
    height: wp(11),
    borderRadius: wp(3.5),
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: hp(1.4)
  },
  cardTitle: {
    fontFamily: Bold,
    fontSize: wp(4.2),
    color: colors.txtPrimary
  },
  cardSub: {
    fontFamily: Regular,
    fontSize: wp(3.2),
    color: colors.txtSecondary,
    marginTop: 2
  },
  tipCard: {
    marginTop: hp(3),
    backgroundColor: colors.surfaceElevated,
    borderRadius: wp(4.5),
    borderWidth: 1,
    borderColor: colors.border,
    padding: wp(4)
  },
  tipTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(1.5),
    marginBottom: hp(0.8)
  },
  tipTitle: {
    fontFamily: Bold,
    fontSize: wp(3.6),
    color: colors.txtPrimary
  },
  tip: {
    fontFamily: Regular,
    fontSize: wp(3.3),
    color: colors.txtTertiary,
    lineHeight: wp(5)
  }
});
