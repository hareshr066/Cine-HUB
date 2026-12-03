import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Circle, Defs, Line, Path, Polygon, RadialGradient, Rect, Stop } from 'react-native-svg';
import type { Movie } from '@cine-hub/core';
import { RADII, TYPOGRAPHY } from '@cine-hub/ui';

interface PosterArtProps {
  movie: Movie;
  width?: number;
  height?: number;
  compact?: boolean;
  onPress?: () => void;
}

export function PosterArt({
  movie,
  width = 148,
  height = 212,
  compact = false,
  onPress,
}: PosterArtProps) {
  const { primary, secondary, accent, motif } = movie.posterTheme;

  const content = (
    <View
      style={[
        styles.container,
        {
          width,
          height,
          backgroundColor: secondary,
          borderColor: 'rgba(255,255,255,0.14)',
        },
      ]}
      accessibilityLabel={`${movie.title} poster`}
    >
      <Svg width={width} height={height} viewBox="0 0 240 340" style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id={`g-${movie.id}`} cx="50%" cy="35%" r="55%">
            <Stop offset="0%" stopColor={accent} stopOpacity="0.48" />
            <Stop offset="100%" stopColor={primary} stopOpacity="0.88" />
          </RadialGradient>
        </Defs>
        <Rect width="240" height="340" fill={`url(#g-${movie.id})`} />
        <Rect
          x="12"
          y="12"
          width="216"
          height="316"
          rx="12"
          fill="none"
          stroke={accent}
          strokeOpacity="0.4"
          strokeWidth="1.5"
        />
        {motif === 'crown' && (
          <Polygon
            points="72,145 88,95 120,122 152,95 168,145"
            fill={accent}
            fillOpacity="0.22"
            stroke={accent}
            strokeWidth="3"
          />
        )}
        {motif === 'wave' && (
          <>
            <Circle cx="120" cy="112" r="34" fill={accent} fillOpacity="0.22" stroke={accent} strokeWidth="2.5" />
            <Path d="M28 170 Q80 144 120 170 T212 170" fill="none" stroke={accent} strokeWidth="3" />
          </>
        )}
        {motif === 'drum' && (
          <>
            <Circle cx="120" cy="122" r="42" fill={accent} fillOpacity="0.18" stroke={accent} strokeWidth="3" />
            <Line x1="84" y1="98" x2="156" y2="146" stroke={accent} strokeWidth="2" />
            <Line x1="156" y1="98" x2="84" y2="146" stroke={accent} strokeWidth="2" />
          </>
        )}
        {motif === 'flame' && (
          <Path
            d="M120,74 C150,104 156,144 120,170 C84,144 90,104 120,74 Z"
            fill={accent}
            fillOpacity="0.25"
            stroke={accent}
            strokeWidth="3"
          />
        )}
        {(motif === 'compass' || motif === 'reel') && (
          <>
            <Circle cx="120" cy="122" r="44" fill="none" stroke={accent} strokeWidth="2.5" strokeDasharray="5 4" />
            <Polygon points="120,80 132,122 120,164 108,122" fill={accent} fillOpacity="0.26" />
          </>
        )}
      </Svg>

      {!compact && (
        <View style={styles.overlay}>
          <View style={styles.topRow}>
            <View style={styles.yearBadge}>
              <Text style={styles.yearText}>{movie.year}</Text>
            </View>
            {movie.isLiveFdfs && (
              <View style={styles.liveBadge}>
                <Text style={styles.liveText}>LIVE</Text>
              </View>
            )}
          </View>

          <View style={styles.bottomCaption}>
            <Text style={[styles.tamilTitle, { color: accent }]} numberOfLines={1}>
              {movie.tamilTitle}
            </Text>
            <Text style={styles.title} numberOfLines={2}>
              {movie.title}
            </Text>
            <Text style={styles.meta} numberOfLines={1}>
              ★ {movie.avgRating.toFixed(1)} · {movie.genres[0]}
            </Text>
          </View>
        </View>
      )}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity activeOpacity={0.84} onPress={onPress}>
        {content}
      </TouchableOpacity>
    );
  }
  return content;
}

const styles = StyleSheet.create({
  container: {
    borderRadius: RADII.lg,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  overlay: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 10,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  yearBadge: {
    backgroundColor: 'rgba(0,0,0,0.62)',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 99,
  },
  yearText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  liveBadge: {
    backgroundColor: '#DC2626',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 99,
  },
  liveText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  bottomCaption: {
    backgroundColor: 'rgba(8,9,13,0.82)',
    borderRadius: 10,
    padding: 8,
  },
  tamilTitle: {
    fontSize: 10,
    fontFamily: TYPOGRAPHY.semiBoldFont,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
    marginTop: 1,
  },
  meta: {
    color: '#D1D5DB',
    fontSize: 10,
    marginTop: 2,
  },
});
