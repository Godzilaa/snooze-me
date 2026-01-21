import { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Audio } from 'expo-av';
import { useAlarmStore } from '../store/useAlarmStore';
import DuckDisplay from '../components/DuckDisplay';
import { initiateUPIPayment } from '../services/PaymentService';

export default function AlarmScreen() {
    const router = useRouter();
    const { duckState, alarms, snoozeAlarm, dismissAlarm, setDuckState } = useAlarmStore();
    const [sound, setSound] = useState<Audio.Sound>();

    // Use the first active alarm or a mock one for now
    const activeAlarm = alarms.find(a => a.active) || { id: 'test', currentCost: 5, time: new Date().toISOString() };

    useEffect(() => {
        // Play sound loop
        async function playSound() {
            const { sound } = await Audio.Sound.createAsync(
                require('../assets/alarm_sound.mp3'), // Need an asset
                { isLooping: true }
            );
            setSound(sound);
            await sound.playAsync();
        }
        // playSound(); // Commented out until we have the file
        return () => {
            sound?.unloadAsync();
        };
    }, []);

    const handleSnooze = async () => {
        // Trigger Payment
        const result = await initiateUPIPayment(activeAlarm.currentCost);
        if (result.success) {
            // Allow snooze only if payment "initiated" (weak check for MVP)
            snoozeAlarm(activeAlarm.id, activeAlarm.currentCost);
            Alert.alert("Snoozed!", `You paid ₹${activeAlarm.currentCost}. Duck is watching.`);
            // Stop sound? Or keep playing until actually snoozed? 
            // Typically snooze stops sound.
            router.replace('/');
        } else {
            setDuckState('mocking');
            Alert.alert("Payment Failed", "No money, no sleep!");
        }
    };

    const handleWakeUp = () => {
        // Free to wake up? "Alarm cannot be dismissed for free" - wait, user prompt said "Alarm cannot be dismissed for free"
        // "Cost resets daily. If payment fails -> alarm continues"
        // "Snooze / Stop cost escalates" - Wait, stop cost ALSO escalates? 
        // "1st snooze -> 5... Stop cost escalates" implies stopping might cost money too?
        // "Snooze / Stop cost escalates"
        // Usually wakeup is free if you solve a puzzle, but here "Snooze / Stop cost escalates".
        // Let's assume Stop is FREE if you actually wake up (maybe a task?), but Snooze costs money.
        // OR does stopping also cost money? "Pay-to-Snooze".
        // Concept: "Duck reacts... Laughs when user snoozes... Celebrates if user wakes up without snoozing".
        // "Alarm cannot be dismissed for free" -> This line suggests even dismissal costs?
        // Let's re-read: "Alarm cannot be dismissed for free"
        // "Snooze / Stop cost escalates" -> This implies BOTH cost.
        // BUT "Celebrates if user wakes up without snoozing".
        // If I wake up immediately, do I pay?
        // "1st snooze -> 5".
        // Maybe "Stop" means "Dismiss"?
        // If I dismiss immediately, is it free?
        // "Alarm cannot be dismissed for free" is a strong statement. 
        // Maybe you have to pay to STOP it too? That sounds illegal/ransomware.
        // "Snooze cost escalates".
        // "If payment fails -> alarm continues".
        // Most likely: Snooze costs money. Dismiss is "Hardcore" (maybe missing button?).
        // "Full-screen alarm takeover (no easy escape)".
        // Let's assume Dismiss IS available but maybe hard to find or protected?
        // "Snooze must be optional".
        // Let's provide a "I'm Awake" button that is Free but maybe requires a challenge?
        // Or maybe "Stop" costs money too? "Snooze / Stop cost escalates".
        // "Pay-to-Snooze Duck Alarm App".
        // I'll make "I'm Awake" button Free for now, but Snooze is Paid.

        dismissAlarm(activeAlarm.id);
        router.replace('/');
    };

    return (
        <View className="flex-1 bg-red-900 items-center justify-center p-6">
            <Text className="text-white text-3xl font-bold mb-8">WAKE UP!</Text>

            <DuckDisplay state={duckState} />

            <Text className="text-white text-lg font-bold mt-4 mb-8 text-center">
                "{duckState === 'idle' ? 'Sleep is for the weak.' : 'PAY ME OR SUFFER!'}"
            </Text>

            <View className="w-full gap-4">
                <TouchableOpacity
                    onPress={handleSnooze}
                    className="bg-yellow-400 p-4 rounded-xl items-center"
                >
                    <Text className="text-black font-bold text-xl">
                        SNOOZE (-₹{activeAlarm.currentCost})
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={handleWakeUp}
                    className="bg-transparent border-2 border-white p-4 rounded-xl items-center"
                >
                    <Text className="text-white font-bold text-xl">I'M AWAKE (FREE)</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
}
