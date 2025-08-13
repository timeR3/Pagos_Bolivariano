'use server';

import { extractDataFromReceipt, type ExtractDataFromReceiptInput } from '@/ai/flows/extract-concepto-from-receipt';

export async function extractDataAction(input: ExtractDataFromReceiptInput) {
    try {
        const result = await extractDataFromReceipt(input);
        return result;
    } catch (error) {
        console.error("Error in extractDataAction:", error);
        // Return a default value in case of an error to prevent the client from crashing.
        return { concepto: '', estado: 'Error de extracción' };
    }
}
