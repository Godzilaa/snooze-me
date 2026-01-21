import { View, Text, ScrollView, TouchableOpacity, Alert } from "react-native";
import { Link, useRouter } from "expo-router";
import { useAlarmStore } from "../store/useAlarmStore";
import { useState } from "react";
import { scheduleAlarmNotification } from "../services/NotificationService";

export default function Home() {
    const router = useRouter();
    const { alarms, totalMoneyLost, addAlarm, toggleAlarm } = useAlarmStore();

    const handleAddAlarm = async () => {
        // For MVP, just add an alarm 10 seconds from now for testing
        const now = new Date();
        const alarmTime = new Date(now.getTime() + 10 * 1000);

        // Schedule notification
        await scheduleAlarmNotification("Wake Up!", "The duck is watching.", 10);

        addAlarm(alarmTime);
        Alert.alert("Alarm Set", "Duck will scream in 10 seconds.");
    };

    return (
        <View className="flex-1 bg-black p-6">
            <View className="mt-12 mb-8">
                <Text className="text-4xl font-bold text-white">Duck Up 🦆</Text>
                <Text className="text-zinc-400">Total Wasted: <Text className="text-red-500 font-bold">₹{totalMoneyLost}</Text></Text>
            </View>

            <ScrollView className="flex-1">
                {alarms.length === 0 ? (
                    <View className="items-center justify-center py-20">
                        <Text className="text-zinc-600 text-lg">No alarms. You are safe... for now.</Text>
                    </View>
                ) : (
                    alarms.map((alarm) => (
                        <View key={alarm.id} className="bg-zinc-900 p-4 rounded-xl mb-4 flex-row justify-between items-center bg-opacity-80 border border-zinc-800">
                            <View>
                                <Text className="text-white text-2xl font-bold">
                                    {new Date(alarm.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </Text>
                                <Text className="text-zinc-500 text-sm">
                                    Cost: ₹{alarm.currentCost} | Snoozed: {alarm.snoozeCount}x
                                </Text>
                            </View>
                            <TouchableOpacity
                                onPress={() => toggleAlarm(alarm.id)}
                                className={`px-4 py-2 rounded-lg ${alarm.active ? 'bg-green-500' : 'bg-red-500'}`}
                            >
                                <Text className="font-bold text-white">{alarm.active ? 'ON' : 'OFF'}</Text>
                            </TouchableOpacity>
                        </View>
                    ))
                )}
            </ScrollView>

            <TouchableOpacity
                onPress={handleAddAlarm}
                className="bg-yellow-400 p-4 rounded-full items-center mb-8"
            >
                <Text className="text-black font-bold text-lg">+ NEW ALARM (10s Test)</Text>
            </TouchableOpacity>

            <Link href="/alarm" asChild>
                <TouchableOpacity className="items-center">
                    <Text className="text-zinc-600 text-sm underline">Open Alarm Screen (Debug)</Text>
                </TouchableOpacity>
            </Link>
        </View>
    );
}
