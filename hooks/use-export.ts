import { useCallback } from 'react';
import {
  ExportService,
  ExportableData,
  ExportColumn,
  ExportOptions,
  ExportSheet,
} from '@/lib/export-service';

/**
 * Hook para facilitar o uso do serviço de exportação
 */
export function useExport() {
  /**
   * Exporta dados para CSV
   */
  const exportToCSV = useCallback(
    (
      data: ExportableData[],
      columns: ExportColumn[],
      options: ExportOptions
    ) => {
      ExportService.exportToCSV(data, columns, options);
    },
    []
  );

  /**
   * Gera conteúdo CSV sem fazer download
   */
  const generateCSV = useCallback(
    (
      data: ExportableData[],
      columns: ExportColumn[],
      options: ExportOptions = { filename: 'export.csv' }
    ) => {
      return ExportService.generateCSV(data, columns, options);
    },
    []
  );

  /**
   * Faz download de conteúdo CSV
   */
  const downloadCSV = useCallback(
    (
      csvContent: string,
      filename: string,
      options: ExportOptions = { filename }
    ) => {
      ExportService.downloadCSV(csvContent, filename, options);
    },
    []
  );

  return {
    exportToCSV,
    generateCSV,
    downloadCSV,
    formatters: ExportService.formatters,
    exportToExcelSheets: useCallback(
      (sheets: ExportSheet[], options: ExportOptions) => {
        ExportService.exportToExcelSheets(sheets, options);
      },
      []
    ),
  };
}
