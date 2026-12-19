
import React from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native';

interface MoodSelectorProps {
  selectedMoods: string[],
  onChange: (moods: string[]) => void,
  styles: {
    card: ViewStyle;
    sectionTitle: TextStyle;
  };
}

const vibes: string[] = [
  'Calm', 'Happy', 'Romantic', 'Passionate',
  'Melancholic', 'Mysterious', 'Confident',
  'Playful', 'Nostalgic', 'Dreamy', 'Serene',
  'Energetic', 'Minimalist', 'Vintage', 'Retro',
  'Pastel', 'Earthy', 'Moody', 'Dark Academia',
  'Cottagecore', 'Coastal', 'Bohemian', 'Futuristic',
  'Luxury', 'Ocean', 'Forest', 'Sunset',
  'Tropical', 'Autumn', 'Celestial', 'Bold',
  'Soft', 'Vibrant', 'Ethereal', 'Whimsical',
];

export default function StepTwo({ styles: parentStyles, selectedMoods, onChange }: MoodSelectorProps) {

  const toggleMood = (mood: string) => {
    if (selectedMoods.includes(mood)) {
      onChange(selectedMoods.filter(item => item !== mood));
    } else if (selectedMoods.length < 3) {
      onChange([...selectedMoods, mood]);
    }
  };

  return (
    <View>
      <View style={parentStyles.card}>

        <Text style={parentStyles.sectionTitle}>
          What&apos;s the vibe?
        </Text>

        <Text>
          Choose up to 3 moods that inspire you. <Text style={styles.label}> (Optional) </Text>
        </Text>

        <View style={styles.chipContainer}>
          {vibes.map(mood => {
            const selected = selectedMoods.includes(mood);

            return (
              <Pressable
                key={mood}
                onPress={() => toggleMood(mood)}
                style={[
                  styles.chip,
                  selected && styles.selectedChip,
                ]}
              >
                <Text
                  style={[
                    styles.chipText,
                    selected && styles.selectedChipText,
                  ]}
                >
                  {mood}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.label}>
          {selectedMoods.length} of 3 selected
        </Text>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 12,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 30,
    backgroundColor: '#F0F0F0',
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  selectedChip: {
    backgroundColor: '#292929',
    borderColor: '#292929',
  },
  chipText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#555555',
  },
  selectedChipText: {
    color: '#FFFFFF',
  },
  label: {
    fontSize: 12,
    fontWeight: 100
  }
});
