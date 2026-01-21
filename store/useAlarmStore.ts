import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type DuckState = 'idle' | 'angry' | 'mocking' | 'celebrating';

export interface Alarm {
    id: string;
    time: string; // ISO string
    active: boolean;
    snoozeCount: number;
    currentCost: number;
}

interface AlarmState {
    alarms: Alarm[];
    totalMoneyLost: number;
    duckState: DuckState;

    // Actions
    addAlarm: (time: Date) => void;
    toggleAlarm: (id: string) => void;
    snoozeAlarm: (id: string, cost: number) => void;
    dismissAlarm: (id: string) => void; // Only allowed if paid or free (not free in this app technically)
    resetSnooze: (id: string) => void;
    setDuckState: (state: DuckState) => void;
}

export const useAlarmStore = create<AlarmState>()(
    persist(
        (set, get) => ({
            alarms: [],
            totalMoneyLost: 0,
            duckState: 'idle',

            addAlarm: (time: Date) => {
                const newAlarm: Alarm = {
                    id: Date.now().toString(),
                    time: time.toISOString(),
                    active: true,
                    snoozeCount: 0,
                    currentCost: 5, // Starts at 5
                };
                set((state) => ({ alarms: [...state.alarms, newAlarm] }));
            },

            toggleAlarm: (id: string) => {
                set((state) => ({
                    alarms: state.alarms.map((a) =>
                        a.id === id ? { ...a, active: !a.active } : a
                    ),
                }));
            },

            snoozeAlarm: (id: string, cost: number) => {
                set((state) => ({
                    totalMoneyLost: state.totalMoneyLost + cost,
                    duckState: 'mocking', // Duck mocks you for paying
                    alarms: state.alarms.map((a) => {
                        if (a.id === id) {
                            const nextCount = a.snoozeCount + 1;
                            let nextCost = 0;
                            // 5 -> 20 -> 50 -> 100 -> 200 ...
                            if (nextCount === 0) nextCost = 5;
                            else if (nextCount === 1) nextCost = 20;
                            else if (nextCount === 2) nextCost = 50;
                            else nextCost = Math.pow(2, nextCount - 3) * 100; // Exponential

                            return { ...a, snoozeCount: nextCount, currentCost: nextCost };
                        }
                        return a;
                    }),
                }));
            },

            dismissAlarm: (id: string) => {
                set((state) => ({
                    duckState: 'celebrating',
                    alarms: state.alarms.map((a) =>
                        a.id === id ? { ...a, active: false, snoozeCount: 0, currentCost: 5 } : a
                    ),
                }));
            },

            resetSnooze: (id: string) => {
                set((state) => ({
                    alarms: state.alarms.map((a) =>
                        a.id === id ? { ...a, snoozeCount: 0, currentCost: 5 } : a
                    ),
                }));
            },

            setDuckState: (state: DuckState) => set({ duckState: state }),
        }),
        {
            name: 'alarm-storage',
            storage: createJSONStorage(() => AsyncStorage),
        }
    )
);
