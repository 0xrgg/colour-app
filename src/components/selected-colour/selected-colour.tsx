import { View, StyleSheet } from "react-native";


interface SelectedColourProps {
    colour: string
}

export default function SelectedColour({colour} : SelectedColourProps) {

    return(
        <View style={[ styles.container, { backgroundColor: colour }]}>
            
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        borderWidth: 2,
        borderRadius: 8,
        height: 100,
        width: '100%',
        marginTop: 10,
        borderColor: '#fff',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
    }
});