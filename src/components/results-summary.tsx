
"use client";

import React, { useMemo } from 'react';
import type { ProcessedPage } from "@/lib/types";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { ResultsTable } from './results-table';
import { cn } from '@/lib/utils';
import { CheckCircle, AlertTriangle, XCircle } from 'lucide-react';

interface ResultsSummaryProps {
  results: ProcessedPage[];
}

const statusConfig = {
  ok: {
    label: "Resultados OK",
    variant: "default",
    icon: <CheckCircle className="h-5 w-5 text-green-500" />,
    style: "border-green-500/50",
    value: "ok"
  },
  warn: {
    label: "Resultados con Advertencia",
    variant: "secondary",
    icon: <AlertTriangle className="h-5 w-5 text-yellow-500" />,
    style: "border-yellow-500/50",
    value: "warn"
  },
  err: {
    label: "Resultados con Error",
    variant: "destructive",
    icon: <XCircle className="h-5 w-5 text-red-500" />,
    style: "border-red-500/50",
    value: "err"
  },
};

export function ResultsSummary({ results }: ResultsSummaryProps) {
  const summary = useMemo(() => {
    return results.reduce((acc, result) => {
      if (!acc[result.status]) {
        acc[result.status] = [];
      }
      acc[result.status].push(result);
      return acc;
    }, {} as Record<ProcessedPage['status'], ProcessedPage[]>);
  }, [results]);

  if (results.length === 0) {
    return null;
  }
  
  const statusOrder: ProcessedPage['status'][] = ['ok', 'warn', 'err'];

  return (
    <div className="mt-6 animate-in fade-in space-y-4">
      <h3 className="text-lg font-semibold">Resumen de Resultados</h3>
      <Accordion type="multiple" className="w-full" defaultValue={['ok', 'warn', 'err']}>
        {statusOrder.map((statusKey) => {
          const pages = summary[statusKey];
          if (!pages || pages.length === 0) return null;

          const config = statusConfig[statusKey];

          return (
            <AccordionItem value={config.value} key={statusKey} className={cn("border-l-4 rounded-r-md rounded-l-sm mb-2", config.style)}>
              <AccordionTrigger className="px-4 py-3 hover:no-underline rounded-r-md data-[state=open]:bg-muted/50">
                <div className="flex items-center gap-3">
                  {config.icon}
                  <span className="text-base font-medium">{config.label}</span>
                  <Badge variant={config.variant}>{pages.length} archivo{pages.length !== 1 ? 's' : ''}</Badge>
                </div>
              </AccordionTrigger>
              <AccordionContent className="p-0">
                <ResultsTable results={pages} variant="compact" />
              </AccordionContent>
            </AccordionItem>
          );
        })}
      </Accordion>
    </div>
  );
}
