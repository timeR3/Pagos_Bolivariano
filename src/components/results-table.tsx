"use client";

import type { ProcessedPage } from "@/lib/types";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Download, FileText, HardDrive, Info } from "lucide-react";
import { Button } from "./ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./ui/tooltip";
import { cn } from "@/lib/utils";

interface ResultsTableProps {
  results: ProcessedPage[];
  variant?: 'default' | 'compact';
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

export function ResultsTable({ results, variant = 'default' }: ResultsTableProps) {
  if (results.length === 0) {
    return null;
  }

  const isCompact = variant === 'compact';

  return (
    <TooltipProvider>
      <div className={cn(!isCompact && "rounded-lg border mt-6 animate-in fade-in")}>
        <Table>
          {!isCompact && (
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
          )}
          <TableBody>
            {results.map((result) => (
              <TableRow key={result.id} className={cn(isCompact && "text-sm")}>
                {!isCompact && <TableCell className="font-medium">{result.pageNumber}</TableCell>}
                <TableCell className="font-mono text-sm max-w-xs truncate">
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <span className="flex items-center gap-2"><FileText className="h-4 w-4 text-muted-foreground" />{result.fileName}</span>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p>{result.fileName}</p>
                        </TooltipContent>
                    </Tooltip>
                </TableCell>
                <TableCell className="max-w-xs truncate">
                    <Tooltip>
                        <TooltipTrigger asChild>
                           <span className="flex items-center gap-2"><Info className="h-4 w-4 text-muted-foreground" />{result.concepto || "No encontrado"}</span>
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
                {!isCompact && <TableCell className="text-right font-mono text-sm">{result.size}</TableCell>}
                 {isCompact && (
                    <TableCell className="font-mono text-xs text-right text-muted-foreground">
                        <span className="flex items-center justify-end gap-2"><HardDrive className="h-3 w-3" />{result.size}</span>
                    </TableCell>
                 )}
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
