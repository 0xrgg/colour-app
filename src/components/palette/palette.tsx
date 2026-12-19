import { useState, useRef, useEffect } from 'react';
import {
    View,
    Pressable,
    StyleSheet,
    GestureResponderEvent,
    LayoutChangeEvent,
} from 'react-native';
import type { ComponentRef } from 'react';
import { LinearGradient } from 'expo-linear-gradient';

interface ColourPickerProps {
    hue: number;
    position: { x: number; y: number } | null; // marker position from the parent; null = not chosen yet
    onColourChange: (x: number, y: number) => void;
    selectedColour: (colour: string) => void;
}

// Pure colour helpers: they live outside the component because they don't use props or state.
// convert hue to a hex colour for the gradient
const hueToHex = (hue: number) => {
    const h = Math.max(0, Math.min(360, hue));
    const c = 1;
    const x = 1 - Math.abs((h / 60) % 2 - 1);

    let r = 0, g = 0, b = 0;

    if (h < 60) [r, g, b] = [c, x, 0];
    else if (h < 120) [r, g, b] = [x, c, 0];
    else if (h < 180) [r, g, b] = [0, c, x];
    else if (h < 240) [r, g, b] = [0, x, c];
    else if (h < 300) [r, g, b] = [x, 0, c];
    else [r, g, b] = [c, 0, x];

    return '#' + [r, g, b]
        .map(v => Math.round(v * 255).toString(16).padStart(2, '0'))
        .join('');
};

// convert HSV coordinates into RGB
const hsvToRgb = (h: number, s: number, v: number) => {
    const c = v * s;
    const x = c * (1 - Math.abs((h / 60) % 2 - 1));
    const m = v - c;

    let r = 0, g = 0, b = 0;

    if (h < 60) [r, g, b] = [c, x, 0];
    else if (h < 120) [r, g, b] = [x, c, 0];
    else if (h < 180) [r, g, b] = [0, c, x];
    else if (h < 240) [r, g, b] = [0, x, c];
    else if (h < 300) [r, g, b] = [x, 0, c];
    else [r, g, b] = [c, 0, x];

    return {
        r: Math.round((r + m) * 255),
        g: Math.round((g + m) * 255),
        b: Math.round((b + m) * 255)
    };
};

// convert RGB into hex
const rgbToHex = (r: number, g: number, b: number) => {
    return '#' + [r, g, b]
        .map(v => v.toString(16).padStart(2, '0'))
        .join('')
        .toUpperCase();
};

// get colour from the selected coordinates
const getColourFromCoordinates = (
    x: number,
    y: number,
    width: number,
    height: number,
    hue: number
) => {
    const saturation = Math.max(0, Math.min(1, x / width));
    const value = 1 - Math.max(0, Math.min(1, y / height));

    return hsvToRgb(hue, saturation, value);
};

export default function ColourPicker({
    hue,
    position,
    onColourChange,
    selectedColour
}: ColourPickerProps) {

    const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

    // react to hue changes
    useEffect(() => {
        // On (re)mount the size isn't measured yet, and with no marker there's nothing
        // to recalculate. Skipping here stops a remount from overwriting the saved colour.
        if (!position || dimensions.width === 0 || dimensions.height === 0) return;

        const rgb = getColourFromCoordinates(
            position.x,
            position.y,
            dimensions.width,
            dimensions.height,
            hue);

        selectedColour(rgbToHex(rgb.r, rgb.g, rgb.b));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentionally only re-run when the hue changes
    }, [hue]);

    const pickerRef = useRef<ComponentRef<typeof Pressable>>(null);

    // initialise the marker at the top-right, unless the parent already has a position
    const handleLayout = (event: LayoutChangeEvent) => {
        const { width, height } = event.nativeEvent.layout;

        setDimensions({ width, height });

        if (position || width === 0 || height === 0) return;

        const x = width;
        const y = 0;

        const rgb = getColourFromCoordinates(x, y, width, height, hue);

        selectedColour(rgbToHex(rgb.r, rgb.g, rgb.b));
        onColourChange(x, y);
    };

    // handle user selecting a colour
    const handlePress = (event: GestureResponderEvent) => {
        const { pageX, pageY } = event.nativeEvent;

        pickerRef.current?.measureInWindow(
            (windowX, windowY, width, height) => {

                const x = Math.max(0, Math.min(width, pageX - windowX));
                const y = Math.max(0, Math.min(height, pageY - windowY));

                onColourChange(x, y);

                const rgb = getColourFromCoordinates(
                    x,
                    y,
                    width,
                    height,
                    hue
                );

                selectedColour(rgbToHex(rgb.r, rgb.g, rgb.b));
            }
        );
    };

    return (
        <Pressable
            ref={pickerRef}
            style={styles.container}
            onLayout={handleLayout}
            onPressIn={handlePress}
        >

            <LinearGradient
                colors={['#FFFFFF', hueToHex(hue)]}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                style={StyleSheet.absoluteFill}
            />

            <LinearGradient
                colors={['transparent', '#000000']}
                start={{ x: 0.5, y: 0 }}
                end={{ x: 0.5, y: 1 }}
                style={StyleSheet.absoluteFill}
            />

            <View
                pointerEvents="none"
                style={{
                    position: 'absolute',
                    left: (position?.x ?? 0) - 8,
                    top: (position?.y ?? 0) - 8,
                    width: 16,
                    height: 16,
                    borderRadius: 8,
                    borderWidth: 2,
                    borderColor: '#FFFFFF',
                    backgroundColor: 'transparent',
                }}
            />

        </Pressable>
    );
}

const styles = StyleSheet.create({
    container: {
        height: 300,
        width: '90%',
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#787e86',
        overflow: 'hidden',
    }
});