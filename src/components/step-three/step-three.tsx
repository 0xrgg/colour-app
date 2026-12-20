import { useEffect, useState } from "react";
import { View, Text, StyleSheet, ActivityIndicator, ViewStyle, TextStyle } from "react-native";
import { getPalette } from '../../services/palette';
import Skeleton from "../skeleton/skeleton";
import SelectedColour from "../selected-colour/selected-colour";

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

        try {
          const palette = await getPalette({ colour: selectedColour, moods: selectedMoods });
          setColourSuggestions(palette.suggestions);
          setDescription(palette.description);
          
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

                <View style={styles.content}>
                    <Text style={parentStyles.sectionTitle}>
                        Selected colour
                    </Text>
                    <SelectedColour colour={selectedColour} />

                    <View style={styles.paletteHeader}>
                        <Text style={parentStyles.sectionTitle}>Suggested palette</Text>
                        {loading && <ActivityIndicator size="small" color="#2b694f" />}
                    </View>

                    <View style={styles.container}>
                        {loading ? (
                            Array.from({ length: 3 }).map((_, index) => (
                                <Skeleton key={index} width="30%" height={110} borderRadius={12} />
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

                    {loading ? (
                        <View style={styles.descriptionSkeleton}>
                            <Skeleton width="100%" height={12} borderRadius={6} />
                            <Skeleton width="70%" height={12} borderRadius={6} />
                        </View>
                    ) : (
                        <Text style={styles.description}>
                            {description}
                        </Text>
                    )}
                </View>


                
            </View>
        </View>
      )
}

const styles = StyleSheet.create({
    content: {
        gap: 8,
    },
    paletteHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingBottom: 10,
    },
    description: {
        fontSize: 15,
        fontStyle: 'italic',
        lineHeight: 22,
        color: '#20242B',
        marginTop: 8,
    },
    descriptionSkeleton: {
        gap: 8,
        marginTop: 12,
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