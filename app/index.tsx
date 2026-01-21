import { View, Text, ScrollView, TouchableOpacity, Alert, Platform } from "react-native";
import { Link, useRouter } from "expo-router";
import { useAlarmStore } from "../store/useAlarmStore";
import { useState } from "react";
import { scheduleAlarmNotification } from "../services/NotificationService";
import DateTimePicker from '@react-native-community/datetimepicker';

export default function Home() {
    const router = useRouter();
    const { alarms, totalMoneyLost, addAlarm, toggleAlarm } = useAlarmStore();

    const [date, setDate] = useState(new Date());
    const [showPicker, setShowPicker] = useState(false);

    const onChange = (event: any, selectedDate?: Date) => {
        const currentDate = selectedDate || date;
        setShowPicker(Platform.OS === 'ios');
        setDate(currentDate);

        // On Android, the picker dismisses itself, so we check event type
        if (Platform.OS === 'android') {
            if (event.type === 'set') {
                handleAddAlarm(currentDate);
            } else {
                // Cancelled
            }
        }
    };

    const handleAddAlarm = async (selectedTime: Date) => {
        // If time is in past for today, schedule for tomorrow
        const now = new Date();
        let alarmTime = new Date(selectedTime);

        // If the selected time (hours/minutes) is earlier than now, assume it's for tomorrow.
        // But wait, 'selectedTime' usually has today's date if picked from a time picker unless configured otherwise.
        // Let's normalize to today first.
        alarmTime.setFullYear(now.getFullYear(), now.getMonth(), now.getDate());

        if (alarmTime < now) {
            alarmTime.setDate(alarmTime.getDate() + 1);
        }

        // Schedule notification
        await scheduleAlarmNotification("Wake Up!", "The duck is watching.", alarmTime);

        addAlarm(alarmTime);
        Alert.alert("Alarm Set", `Duck will scream at ${alarmTime.toLocaleTimeString()}`);
    };

    const showTimepicker = () => {
        setShowPicker(true);
    };

    const confirmIOSDate = () => {
        handleAddAlarm(date);
        setShowPicker(false);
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

            {/* Button to show picker */}
            <TouchableOpacity
                onPress={showTimepicker}
                className="bg-yellow-400 p-4 rounded-full items-center mb-8"
            >
                <Text className="text-black font-bold text-lg">+ NEW ALARM</Text>
            </TouchableOpacity>

            {/* DateTimePicker Logic */}
            {showPicker && (
                <View>
                    <DateTimePicker
                        testID="dateTimePicker"
                        value={date}
                        mode="time"
                        is24Hour={true}
                        display="default"
                        onChange={onChange}
                    />
                    {Platform.OS === 'ios' && (
                        <TouchableOpacity onPress={confirmIOSDate} className="bg-white p-2 mt-2 rounded items-center">
                            <Text className="font-bold text-black">Confirm Time</Text>
                        </TouchableOpacity>
                    )}
                </View>
            )}

            <Link href="/alarm" asChild>
                <TouchableOpacity className="items-center">
                    <Text className="text-zinc-600 text-sm underline">Open Alarm Screen (Debug)</Text>
                </TouchableOpacity>
            </Link>
        </View>
    );
}
