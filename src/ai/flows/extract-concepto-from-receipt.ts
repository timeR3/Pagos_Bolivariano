'use server';

/**
 * @fileOverview Extracts the 'Concepto' (Concept) field from a receipt page using text analysis and OCR.
 *
 * - extractConceptoFromReceipt - A function that handles the extraction process.
 * - ExtractConceptoFromReceiptInput - The input type for the extractConceptoFromReceipt function.
 * - ExtractConceptoFromReceiptOutput - The return type for the extractConceptoFromReceipt function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExtractConceptoFromReceiptInputSchema = z.object({
  pageText: z.string().describe('The text content of the receipt page.'),
  imageUri: z
    .string()
    .describe(
      'A photo of the receipt page, as a data URI that must include a MIME type and use Base64 encoding. Expected format: data:<mimetype>;base64,<encoded_data>.'
    ),
});
export type ExtractConceptoFromReceiptInput = z.infer<typeof ExtractConceptoFromReceiptInputSchema>;

const ExtractConceptoFromReceiptOutputSchema = z.object({
  concepto: z.string().describe('The extracted concepto from the receipt page.'),
  confidence: z.number().describe('The confidence level of the extraction (0-1).'),
});
export type ExtractConceptoFromReceiptOutput = z.infer<typeof ExtractConceptoFromReceiptOutputSchema>;

export async function extractConceptoFromReceipt(
  input: ExtractConceptoFromReceiptInput
): Promise<ExtractConceptoFromReceiptOutput> {
  return extractConceptoFromReceiptFlow(input);
}

const extractConceptoPrompt = ai.definePrompt({
  name: 'extractConceptoPrompt',
  input: {schema: ExtractConceptoFromReceiptInputSchema},
  output: {schema: ExtractConceptoFromReceiptOutputSchema},
  prompt: `You are an expert at extracting the 'Concepto' field from receipts.

  Given the text content and an image of a receipt page, extract the 'Concepto' field.
  Try to use text analysis first, and use OCR only if the text analysis fails.

  The 'Concepto' field is the description or reason for the transaction on the receipt.

  Text Content: {{{pageText}}}
  Image: {{media url=imageUri}}
  
  If extraction fails, return an empty string for concepto and 0 for confidence.
`,
});

const extractConceptoFromReceiptFlow = ai.defineFlow(
  {
    name: 'extractConceptoFromReceiptFlow',
    inputSchema: ExtractConceptoFromReceiptInputSchema,
    outputSchema: ExtractConceptoFromReceiptOutputSchema,
  },
  async input => {
    const {output} = await extractConceptoPrompt(input);
    return output!;
  }
);
