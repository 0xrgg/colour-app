import React, { useEffect, useState } from 'react';
import { Animated, Platform, StyleSheet, ViewStyle } from 'react-native';

interface SkeletonProps {
    width: number | `${number}%`;
    height: number;
    borderRadius?: number;
    style?: ViewStyle;
}

export default function Skeleton({
    width,
    height,
    borderRadius = 8,
    style
}: SkeletonProps) {
    const [opacity] = useState(() => new Animated.Value(1));

    useEffect(() => {
        const nativeDriver = Platform.OS !== 'web';
        const pulse = Animated.loop(
            Animated.sequence([
                Animated.timing(opacity, { toValue: 0.5, duration: 700, useNativeDriver: nativeDriver }),
                Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: nativeDriver }),
            ])
        );
        pulse.start();
        return () => pulse.stop();
    }, [opacity]);

    return (
        <Animated.View
            style={[
                styles.skeleton,
                {
                    width,
                    height,
                    borderRadius,
                    opacity
                },
                style
            ]}
        />
    );
}

const styles = StyleSheet.create({
    skeleton: {
        backgroundColor: '#E5E7EB',
    }
});
