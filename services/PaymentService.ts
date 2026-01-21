import * as Linking from 'expo-linking';
import { Platform } from 'react-native';

export interface PaymentParams {
    pa: string; // Payee VPA
    pn: string; // Payee Name
    am: string; // Amount
    tn: string; // Transaction Note
    cu: string; // Currency (INR)
}

export async function initiateUPIPayment(amount: number): Promise<{ success: boolean; message: string }> {
    const vpa = 'duckup@upi'; // Placeholder VPA
    const name = 'Duck Up Alarm';
    const note = 'Snooze Fee';
    const currency = 'INR';

    // Construct UPI URL
    // upi://pay?pa=...&pn=...&am=...&tn=...&cu=INR
    const url = `upi://pay?pa=${vpa}&pn=${encodeURIComponent(name)}&am=${amount.toFixed(2)}&tn=${encodeURIComponent(note)}&cu=${currency}`;

    const canOpen = await Linking.canOpenURL(url);

    if (!canOpen) {
        // In emulator, we can't open UPI. Mock success for dev.
        if (__DEV__) {
            console.log('Dev mode: Mocking payment success');
            // In a real app we'd wait for a return deep link or webhook.
            // For Intent based, we usually wait for app foreground with check.
            // Here we just return true for "Intent Launched".
            return { success: true, message: 'Intent Launched' };
        }
        return { success: false, message: 'No UPI app found' };
    }

    try {
        await Linking.openURL(url);
        // There is no direct callback from openURL for success/failure.
        // The user must return to the app manually.
        // We assume "initiated". Validation happens via deep link return or manually checking via backend.
        // Since we don't have a backend validation yet, this is "fire and pray".
        return { success: true, message: 'Payment Initiated' };
    } catch (err) {
        return { success: false, message: 'Failed to open UPI app' };
    }
}
