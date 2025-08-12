'use server';

import { extractConceptoFromReceipt, type ExtractConceptoFromReceiptInput } from '@/ai/flows/extract-concepto-from-receipt';

export async function extractConceptoAction(input: ExtractConceptoFromReceiptInput) {
    try {
        const result = await extractConceptoFromReceipt(input);
        return result;
    } catch (error) {
        console.error("Error in extractConceptoAction:", error);
        // Return a default value in case of an error to prevent the client from crashing.
        return { concepto: '', confidence: 0 };
    }
}
