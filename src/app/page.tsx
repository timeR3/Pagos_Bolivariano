
'use client';

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { FileUploader } from '@/components/file-uploader';
import { ResultsSummary } from '@/components/results-summary';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { extractConceptoAction } from './actions';
import { sanitizeFilename } from '@/lib/sanitizer';
import type { ProcessedPage } from '@/lib/types';
import { FileText, Cog, X, FileArchive, List, Bot } from 'lucide-react';

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState<string[]>([]);
  const [results, setResults] = useState<ProcessedPage[]>([]);
  const [downloadAsZip, setDownloadAsZip] = useState(true);

  const { toast } = useToast();
  const processingCancelled = useRef(false);

  const addLog = useCallback((message: string) => {
    setLogs((prevLogs) => [...prevLogs, `${new Date().toLocaleTimeString()}: ${message}`]);
  }, []);

  useEffect(() => {
    if (file) {
      addLog(`Archivo seleccionado: ${file.name}`);
      setResults([]);
      setLogs([`Archivo seleccionado: ${file.name}`]);
    }
  }, [file, addLog]);

  const handleProcessPdf = async () => {
    if (!file) {
      toast({ title: 'Error', description: 'Por favor, selecciona un archivo PDF primero.', variant: 'destructive' });
      return;
    }

    setIsProcessing(true);
    setResults([]);
    setProgress(0);
    processingCancelled.current = false;
    addLog('Iniciando procesamiento...');

    try {
      const { getDocument, GlobalWorkerOptions } = await import('pdfjs-dist');
      const { PDFDocument } = await import('pdf-lib');
      const JSZip = (await import('jszip')).default;
      const { saveAs } = (await import('file-saver'));

      GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.worker.min.mjs`;

      const arrayBuffer = await file.arrayBuffer();
      // Pass a copy of the buffer to each library to avoid detaching issues
      const pdfDoc = await getDocument({ data: arrayBuffer.slice(0) }).promise;
      const pdfLibDoc = await PDFDocument.load(arrayBuffer.slice(0));
      const numPages = pdfDoc.numPages;

      if (numPages > 300) {
        toast({ title: 'Advertencia', description: 'El PDF tiene más de 300 páginas. El proceso puede ser lento.', variant: 'default' });
      }

      const processedPages: ProcessedPage[] = [];
      const usedFilenames = new Map<string, number>();

      for (let i = 1; i <= numPages; i++) {
        if (processingCancelled.current) {
          addLog('Procesamiento cancelado por el usuario.');
          break;
        }

        setProgress(Math.round((i / numPages) * 100));
        addLog(`Procesando página ${i} de ${numPages}...`);

        const page = await pdfDoc.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map((item: any) => item.str).join(' ');

        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        if (!context) {
          addLog(`Error: no se pudo obtener el contexto del canvas para la página ${i}.`);
          continue;
        }
        const viewport = page.getViewport({ scale: 1.5 });
        canvas.height = viewport.height;
        canvas.width = viewport.width;
        await page.render({ canvasContext: context, viewport: viewport }).promise;
        const imageUri = canvas.toDataURL('image/png');

        const { concepto, confidence } = await extractConceptoAction({ pageText, imageUri });
        
        let sanitized = sanitizeFilename(concepto);
        if (!sanitized) {
          sanitized = `comprobante-p${String(i).padStart(2, '0')}`;
          addLog(`No se encontró concepto para la página ${i}. Usando nombre por defecto.`);
        }

        let finalFilename = sanitized;
        const count = usedFilenames.get(sanitized) || 0;
        if(count > 0) {
            finalFilename = `${sanitized}-v${count + 1}`;
        }
        usedFilenames.set(sanitized, count + 1);

        const newPdfDoc = await PDFDocument.create();
        const [copiedPage] = await newPdfDoc.copyPages(pdfLibDoc, [i - 1]);
        newPdfDoc.addPage(copiedPage);
        const pdfBytes = await newPdfDoc.save();

        let status: ProcessedPage['status'];
        if (confidence >= 0.85) status = 'ok';
        else if (confidence >= 0.6) status = 'warn';
        else status = 'err';

        processedPages.push({
          id: `${file.name}-p${i}`,
          pageNumber: i,
          fileName: `${finalFilename}.pdf`,
          size: `${(pdfBytes.length / 1024).toFixed(2)} KB`,
          concepto: concepto || 'No encontrado',
          confidence,
          pdfBytes,
          status,
        });

        addLog(`Página ${i} procesada. Concepto: "${concepto || 'N/A'}" (Confianza: ${confidence.toFixed(2)})`);
      }

      setResults(processedPages);
      addLog('Procesamiento completado.');

      if (downloadAsZip && !processingCancelled.current) {
        addLog('Creando archivo ZIP...');
        const zip = new JSZip();
        processedPages.forEach(p => {
          zip.file(p.fileName, p.pdfBytes);
        });
        const zipBlob = await zip.generateAsync({ type: 'blob' });
        saveAs(zipBlob, `comprobantes_${Date.now()}.zip`);
        addLog('Archivo ZIP descargado.');
      } else if (!downloadAsZip && !processingCancelled.current) {
        addLog('Iniciando descargas individuales...');
        processedPages.forEach(p => {
          const blob = new Blob([p.pdfBytes], { type: 'application/pdf' });
          saveAs(blob, p.fileName);
        });
        addLog('Descargas individuales completadas.');
      }
    } catch (error: any) {
      console.error(error);
      const errorMessage = error.message || 'Ocurrió un error desconocido.';
      addLog(`Error fatal: ${errorMessage}`);
      toast({ title: 'Error en el procesamiento', description: errorMessage, variant: 'destructive' });
    } finally {
      setIsProcessing(false);
      setProgress(100);
    }
  };

  const handleCancel = () => {
    processingCancelled.current = true;
  };

  return (
    <main className="container mx-auto p-4 md:p-8">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <div className="flex items-center gap-4">
            <FileText className="h-10 w-10 text-primary" />
            <div>
              <CardTitle className="text-2xl font-bold">Comprobante Splitter</CardTitle>
              <CardDescription>Sube un PDF con múltiples comprobantes para dividirlos y renombrarlos automáticamente.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <FileUploader onFileSelect={setFile} />

          <div className="mt-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center space-x-2">
                <Switch id="zip-mode" checked={downloadAsZip} onCheckedChange={setDownloadAsZip} />
                <Label htmlFor="zip-mode" className="flex items-center gap-2"><FileArchive className="h-4 w-4" />Descargar como .zip</Label>
              </div>
              <p className="text-sm text-muted-foreground flex items-center gap-2"><Bot className="h-4 w-4 text-accent" />La extracción de conceptos es asistida por IA.</p>
            </div>
          </div>

          <Separator className="my-6" />

          {isProcessing ? (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <p className="font-medium">Procesando...</p>
                <p className="text-sm text-muted-foreground">{progress}%</p>
              </div>
              <Progress value={progress} />
              <Card className="bg-background/50">
                <CardHeader className="p-4">
                  <CardTitle className="text-base flex items-center gap-2"><List className="h-4 w-4" />Registro de Actividad</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <ScrollArea className="h-48 p-4 pt-0">
                    <div className="font-mono text-xs space-y-1">
                      {logs.map((log, i) => (
                        <p key={i}>{log}</p>
                      ))}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
              <Button onClick={handleCancel} variant="destructive" className="w-full">
                <X className="mr-2 h-4 w-4" /> Cancelar
              </Button>
            </div>
          ) : (
            <Button onClick={handleProcessPdf} disabled={!file} className="w-full text-lg py-6">
              <Cog className="mr-2 h-5 w-5" /> Procesar PDF
            </Button>
          )}

          <ResultsSummary results={results} />

        </CardContent>
      </Card>
    </main>
  );
}
