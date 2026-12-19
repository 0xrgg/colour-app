import { View, Text, StyleSheet, ViewStyle, TextStyle } from "react-native";
import ColourPicker from "../palette/palette";
import HuePicker from "../huepicker/huepicker";
import SelectedColour from "../selected-colour/selected-colour";

interface StepOneProps {
    selectedColour: string | undefined,
    onSelectedColour: (color: string) => void,
    hue: number | null,
    onHueChange: (hue: number) => void,
    shade: { x: number, y: number } | null,
    onShadeChange: (shade: { x: number, y: number }) => void,
    styles: {
        card: ViewStyle,
        sectionTitle: TextStyle
    }
}

export default function StepOne({
    styles: parentStyles,
    selectedColour,
    onSelectedColour,
    hue,
    onHueChange,
    shade,
    onShadeChange,
}: StepOneProps) {

    return(
        <View>
            <View style={parentStyles.card}>
                <Text style={parentStyles.sectionTitle}>Choose your colour</Text>

                <View style={styles.pickerContainer}>
                <ColourPicker
                    selectedColour={onSelectedColour}
                    hue={hue ?? 0}
                    position={shade}
                    onColourChange={(x, y) => onShadeChange({ x, y })}
                />

                <HuePicker hue={hue} onHueChange={onHueChange} />
                </View>
            </View>

            <View style={parentStyles.card}>
                <Text style={parentStyles.sectionTitle}>
                Your selected colour: {selectedColour ?? ''}
                </Text>

                <SelectedColour colour={selectedColour ?? ''} />
            </View>    
      </View>
    )
}

const styles = StyleSheet.create({
    pickerContainer: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 14,
    margin: '1%'
  },
 })