import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withTiming, withSequence } from 'react-native-reanimated';
import { DuckState } from '../store/useAlarmStore';

// We need actual Lottie files. For now we will use placeholders or a generic URL if allowed, 
// strictly speaking I should use local assets. I'll rely on a placeholder Text if Lottie is missing, 
// or assume assets exist. The user asked for "Duck Animation integration".
// I'll assume I can put files in assets/ or just render a Box for now.

interface DuckDisplayProps {
    state: DuckState;
}

export default function DuckDisplay({ state }: DuckDisplayProps) {
    const scale = useSharedValue(1);
    const rotation = useSharedValue(0);

    useEffect(() => {
        if (state === 'angry' || state === 'mocking') {
            scale.value = withRepeat(withSequence(withTiming(1.2, { duration: 200 }), withTiming(1, { duration: 200 })), -1, true);
            rotation.value = withRepeat(withSequence(withTiming(10, { duration: 100 }), withTiming(-10, { duration: 100 })), -1, true);
        } else {
            scale.value = withTiming(1);
            rotation.value = withTiming(0);
        }
    }, [state]);

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }, { rotate: `${rotation.value}deg` }],
    }));

    const getEmoji = () => {
        switch (state) {
            case 'idle': return '🦆';
            case 'angry': return '👿';
            case 'mocking': return '🤡';
            case 'celebrating': return '😎';
            default: return '🦆';
        }
    };

    return (
        <View className="items-center justify-center p-4">
            <Animated.View style={animatedStyle} className="w-64 h-64 bg-yellow-400 rounded-full items-center justify-center border-4 border-black shadow-lg shadow-yellow-500/50">
                <Text className="text-8xl">{getEmoji()}</Text>
                <Text className="text-xl font-bold uppercase mt-2 text-black">{state}</Text>
            </Animated.View>
        </View>
    );
}
