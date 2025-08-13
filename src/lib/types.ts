export interface ProcessedPage {
    id: string;
    pageNumber: number;
    fileName: string;
    size: string; // in KB
    concepto: string;
    estado: string;
    pdfBytes: Uint8Array;
  }
  