import { useEffect, useState } from "react";
import { Modal, Pressable, SafeAreaView, View, Text, StyleSheet, ActivityIndicator, ViewStyle, TextStyle } from "react-native";
import { callGemini, GeminiError } from '../../../src/services/gemini';
import Skeleton from "../skeleton/skeleton";
import SelectedColour from "../selected-colour/selected-colour";

interface MoodPalette { description: string; suggestions: string[] }

interface StepThreeProps {
    selectedColour: string,
    selectedMoods: string[],
    styles: {
        card: ViewStyle,
        sectionTitle: TextStyle
    }
}

export default function StepThree( { selectedColour, selectedMoods, styles: parentStyles } : StepThreeProps)  {
      const [loading, setLoading] = useState(true);
      const [description, setDescription] = useState<string>();
      const [colourSuggestions, setColourSuggestions] = useState<string[]>()

      useEffect(() => {
        const findColours = async () => {
        console.log(selectedColour);
        console.log(selectedMoods);

        try {
          const { parsed, text } = await callGemini<MoodPalette>({
            apiKey: process.env.EXPO_PUBLIC_GEMINI_API_KEY!,
            systemInstruction:
              'You are an interior design expert who needs to generate colour palettes. Use current trends and research complimentary colour combinations before making your decisions. Reply only with JSON: {"description": string, "suggestions": string[]}',
            prompt: 'Suggest up to 3 complimentary colours that match the specified \'colour\' provided in the data, using the supplied moods (if present) to steer what sort of palette is to be expected',
            data: { colour: selectedColour!, moods: selectedMoods },
            responseAsJson: true,
          });
          console.log(parsed);
          setColourSuggestions(parsed?.suggestions);
          setDescription(parsed?.description)
          
        } catch (e) {
          console.error(e);
        } finally {
          setLoading(false);
        }
        };

        findColours();
      }, [])
        
      return(
        <View>
            <View style={parentStyles.card}>

              {loading && (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <Text style={[parentStyles.sectionTitle, styles.textLabel]}> Finding your colours </Text>
                    <ActivityIndicator size="large" color='#2b694f' />
                </View>
              )}

                <Text style={parentStyles.sectionTitle}>
                Selected colour
                </Text>
                <SelectedColour colour={selectedColour} />

                <Text style={[parentStyles.sectionTitle, styles.textLabel]}>
                Suggested palette
                </Text>         
                <Text style={parentStyles.sectionTitle}>

                </Text>                
                <View style={styles.container}>
                    {loading ? (
                        Array.from({ length: 3 }).map((_, index) => (
                            <Skeleton key={index} width="100%" height={110} style={styles.colourBox} />
                        ))
                    ) : (
                        colourSuggestions?.map((colour, index) => (
                            <View
                                key={index}
                                style={[
                                    styles.colourBox,
                                    { backgroundColor: colour }
                                ]}
                            />
                        ))
                    )}
                </View>

                <Text style={parentStyles.sectionTitle}>
                {description}
                </Text>                          

                
            </View>
        </View>
      )
}

const styles = StyleSheet.create({
    textLabel: {
        paddingBottom: 2
    },
    container: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        rowGap: 16,
    },
    gridItem: {
        width: '31%',
        gap: 8,
    },    
    colourBox: {
        width: '30%',
        height: 110,
        borderRadius: 12,
        borderWidth: 1,
    },    
})