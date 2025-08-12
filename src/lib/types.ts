export interface ProcessedPage {
    id: string;
    pageNumber: number;
    fileName: string;
    size: string; // in KB
    concepto: string;
    confidence: number;
    pdfBytes: Uint8Array;
    status: 'ok' | 'warn' | 'err';
  }
  