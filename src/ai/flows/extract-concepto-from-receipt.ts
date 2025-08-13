'use server';

/**
 * @fileOverview Extracts the 'Concepto' (Concept) and 'Estado' (Status) fields from a receipt page using text analysis and OCR.
 *
 * - extractDataFromReceipt - A function that handles the extraction process.
 * - ExtractDataFromReceiptInput - The input type for the extractDataFromReceipt function.
 * - ExtractDataFromReceiptOutput - The return type for the extractDataFromReceipt function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExtractDataFromReceiptInputSchema = z.object({
  pageText: z.string().describe('The text content of the receipt page.'),
  imageUri: z
    .string()
    .describe(
      'A photo of the receipt page, as a data URI that must include a MIME type and use Base64 encoding. Expected format: data:<mimetype>;base64,<encoded_data>.'
    ),
});
export type ExtractDataFromReceiptInput = z.infer<typeof ExtractDataFromReceiptInputSchema>;

const ExtractDataFromReceiptOutputSchema = z.object({
  concepto: z.string().describe('The extracted concepto (concept/description) from the receipt page.'),
  estado: z.string().describe('The extracted estado (status) from the receipt page (e.g., "Procesado", "Erroneo").'),
});
export type ExtractDataFromReceiptOutput = z.infer<typeof ExtractDataFromReceiptOutputSchema>;

export async function extractDataFromReceipt(
  input: ExtractDataFromReceiptInput
): Promise<ExtractDataFromReceiptOutput> {
  return extractDataFromReceiptFlow(input);
}

const extractDataPrompt = ai.definePrompt({
  name: 'extractDataPrompt',
  input: {schema: ExtractDataFromReceiptInputSchema},
  output: {schema: ExtractDataFromReceiptOutputSchema},
  prompt: `You are an expert at extracting information from receipts.

  Given the text content and an image of a receipt page, extract the 'Concepto' and 'Estado' fields.
  - The 'Concepto' field is the description or reason for the transaction.
  - The 'Estado' field indicates the status of the order (e.g., "Procesado", "Pendiente", "Erroneo", "Cancelado").

  Prioritize text analysis. Use OCR from the image only if necessary.

  Text Content: {{{pageText}}}
  Image: {{media url=imageUri}}
  
  If a field cannot be extracted, return an empty string for that field.
`,
});

const extractDataFromReceiptFlow = ai.defineFlow(
  {
    name: 'extractDataFromReceiptFlow',
    inputSchema: ExtractDataFromReceiptInputSchema,
    outputSchema: ExtractDataFromReceiptOutputSchema,
  },
  async input => {
    const {output} = await extractDataPrompt(input);
    return output!;
  }
);
