
"use client";

import React, { useMemo } from 'react';
import type { ProcessedPage } from "@/lib/types";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { ResultsTable } from './results-table';
import { cn } from '@/lib/utils';
import { Tag } from 'lucide-react';

interface ResultsSummaryProps {
  results: ProcessedPage[];
}

export function ResultsSummary({ results }: ResultsSummaryProps) {
  const summary = useMemo(() => {
    return results.reduce((acc, result) => {
      const statusKey = result.estado || 'Sin estado';
      if (!acc[statusKey]) {
        acc[statusKey] = [];
      }
      acc[statusKey].push(result);
      return acc;
    }, {} as Record<string, ProcessedPage[]>);
  }, [results]);

  const sortedStates = useMemo(() => {
    return Object.keys(summary).sort();
  }, [summary]);

  if (results.length === 0) {
    return null;
  }
  
  return (
    <div className="mt-6 animate-in fade-in space-y-4">
      <h3 className="text-lg font-semibold">Resumen de Resultados por Estado</h3>
      <Accordion type="multiple" className="w-full" defaultValue={sortedStates}>
        {sortedStates.map((estado) => {
          const pages = summary[estado];
          if (!pages || pages.length === 0) return null;

          return (
            <AccordionItem value={estado} key={estado} className="border-l-4 border-border/50 rounded-r-md rounded-l-sm mb-2">
              <AccordionTrigger className="px-4 py-3 hover:no-underline rounded-r-md data-[state=open]:bg-muted/50">
                <div className="flex items-center gap-3">
                  <Tag className="h-5 w-5 text-muted-foreground" />
                  <span className="text-base font-medium">{estado}</span>
                  <Badge variant="secondary">{pages.length} archivo{pages.length !== 1 ? 's' : ''}</Badge>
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
