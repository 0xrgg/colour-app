
import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useRef, useState } from "react";
import { Pressable, View, StyleSheet, GestureResponderEvent, LayoutChangeEvent } from "react-native";

interface HuePickerProps {
    hue: number | null; // hue in degrees (0–360) from the parent; null = not chosen yet
    onHueChange: (hue: number) => void;
}

export default function HuePicker({ hue, onHueChange }: HuePickerProps) {

    useEffect(() => {
        if (hue === null) onHueChange(0);
    }, []);

    const [barHeight, setBarHeight] = useState(0);

    const handleLayout = (event: LayoutChangeEvent) => {
        setBarHeight(event.nativeEvent.layout.height);
    };

    const pickerRef = useRef<React.ElementRef<typeof Pressable>>(null);

    const handlePress = (event: GestureResponderEvent) => {
        const { pageY } = event.nativeEvent;
        updateHue(pageY);
    };

    const updateHue = (pageY: number) => {
    pickerRef.current?.measureInWindow(
        (windowX, windowY, width, height) => {
        if (height === 0) return;
        const y = Math.max(0, Math.min(height, pageY - windowY));

        // convert the position on the bar into degrees, whatever the bar's size
        onHueChange((y / height) * 360);
    });
};

    return (
        <Pressable
            ref={pickerRef}
            style={styles.hue_container}
            onLayout={handleLayout}
            onPressIn={handlePress}
        >
            <LinearGradient
                colors={[
                    '#FF0000',
                    '#FFFF00',
                    '#00FF00',
                    '#00FFFF',
                    '#0000FF',
                    '#FF00FF',
                    '#FF0000', // back to red so the 7 stops sit at 0°, 60°, … 360°
                ]}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={StyleSheet.absoluteFill}
            />

            <View
                pointerEvents="none"
                style={{
                    position: 'absolute',
                    left: 5,
                    top: ((hue ?? 0) / 360) * barHeight - 8,
                    width: 16,
                    height: 16,
                    borderRadius: 8,
                    borderWidth: 2,
                    borderColor: '#FFFFFF',
                }}
            />
        </Pressable>
    );
}

const styles = StyleSheet.create({
    hue_container: {
        height: 300,
        width: 30,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#787e86',
        overflow: 'hidden',
        position: 'relative',
    }
});
