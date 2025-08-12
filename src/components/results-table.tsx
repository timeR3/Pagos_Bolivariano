"use client";

import type { ProcessedPage } from "@/lib/types";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Download } from "lucide-react";
import { Button } from "./ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip";

interface ResultsTableProps {
  results: ProcessedPage[];
}

function getConfidenceBadgeVariant(status: ProcessedPage['status']): 'default' | 'secondary' | 'destructive' {
  switch (status) {
    case 'ok':
      return 'default';
    case 'warn':
      return 'secondary';
    case 'err':
      return 'destructive';
  }
}

function getConfidenceBadgeLabel(status: ProcessedPage['status']): string {
    switch (status) {
      case 'ok':
        return 'Alta';
      case 'warn':
        return 'Media';
      case 'err':
        return 'Baja';
    }
  }

const handleDownload = (pdfBytes: Uint8Array, fileName: string) => {
    import('file-saver').then(FileSaver => {
        const blob = new Blob([pdfBytes], { type: 'application/pdf' });
        FileSaver.saveAs(blob, fileName);
    });
};

export function ResultsTable({ results }: ResultsTableProps) {
  if (results.length === 0) {
    return null;
  }

  return (
    <TooltipProvider>
      <div className="rounded-lg border mt-6 animate-in fade-in">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Página</TableHead>
              <TableHead>Nombre de Archivo</TableHead>
              <TableHead>Concepto Extraído</TableHead>
              <TableHead className="text-center">Confianza</TableHead>
              <TableHead className="text-right">Tamaño</TableHead>
              <TableHead className="text-right">Acción</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {results.map((result) => (
              <TableRow key={result.id}>
                <TableCell className="font-medium">{result.pageNumber}</TableCell>
                <TableCell className="font-mono text-sm max-w-xs truncate">
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <span>{result.fileName}</span>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>{result.fileName}</p>
                        </TooltipContent>
                    </Tooltip>
                </TableCell>
                <TableCell className="max-w-xs truncate">
                    <Tooltip>
                        <TooltipTrigger asChild>
                           <span>{result.concepto || "No encontrado"}</span>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>{result.concepto || "No encontrado"}</p>
                        </TooltipContent>
                    </Tooltip>
                </TableCell>
                <TableCell className="text-center">
                  <Badge variant={getConfidenceBadgeVariant(result.status)}>
                    {getConfidenceBadgeLabel(result.status)}
                  </Badge>
                </TableCell>
                <TableCell className="text-right font-mono text-sm">{result.size}</TableCell>
                <TableCell className="text-right">
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button variant="ghost" size="icon" onClick={() => handleDownload(result.pdfBytes, result.fileName)}>
                                <Download className="h-4 w-4" />
                                <span className="sr-only">Descargar</span>
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>Descargar PDF</p>
                        </TooltipContent>
                    </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </TooltipProvider>
  );
}
