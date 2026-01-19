/**
 * Export Service
 * Serviço para exportação de dados em diferentes formatos (CSV, Excel, etc.)
 */

export interface ExportableData {
  [key: string]: any;
}

export interface ExportColumn {
  key: string;
  label: string;
  formatter?: (value: any) => string;
}

export interface ExportOptions {
  filename: string;
  includeTimestamp?: boolean;
  useBrazilianFormat?: boolean;
  encoding?: string;
}

export interface ExportSheet {
  name: string;
  data: ExportableData[];
  columns: ExportColumn[];
}

import * as XLSX from 'xlsx';

export class ExportService {
  /**
   * Acessa propriedades aninhadas usando notação de ponto (ex: 'user.name')
   */
  private static getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => {
      return current && current[key] !== undefined ? current[key] : '';
    }, obj);
  }

  /**
   * Gera conteúdo CSV a partir de dados e configurações
   */
  static generateCSV(
    data: ExportableData[],
    columns: ExportColumn[],
    options: ExportOptions = { filename: 'export.csv' }
  ): string {
    const { useBrazilianFormat = true } = options;

    // Cabeçalhos
    const headers = columns.map((col) => col.label);
    const csvRows = [headers.join(',')];

    // Dados
    data.forEach((row) => {
      const csvRow = columns.map((col) => {
 
        let value = this.getNestedValue(row, col.key);

        // Aplicar formatter personalizado se existir
        if (col.formatter) {
          value = col.formatter(value);
        } else {
          // Formatação padrão
          value = this.formatValue(value, useBrazilianFormat);
        }

        // Escapar aspas e adicionar aspas se necessário
        if (
          typeof value === 'string' &&
          (value.includes(',') || value.includes('"') || value.includes('\n'))
        ) {
          value = `"${value.replace(/"/g, '""')}"`;
        }

        return value;
      });

      csvRows.push(csvRow.join(','));
    });

    return csvRows.join('\n');
  }

  /**
   * Formata valor para CSV
   */
  private static formatValue(value: any, useBrazilianFormat: boolean): string {
    if (value === null || value === undefined) {
      return '';
    }

    if (typeof value === 'number') {
      if (useBrazilianFormat) {
        return value.toFixed(2).replace('.', ',');
      }
      return value.toString();
    }

    if (typeof value === 'boolean') {
      return value ? 'Sim' : 'Não';
    }

    if (value instanceof Date) {
      return value.toLocaleDateString('pt-BR');
    }

    return String(value);
  }

  /**
   * Faz download do arquivo CSV
   */
  static downloadCSV(
    csvContent: string,
    filename: string,
    options: ExportOptions = { filename: 'export.csv' }
  ): void {
    const { includeTimestamp = true, encoding = 'utf-8' } = options;

    // Adicionar timestamp ao nome do arquivo se solicitado
    let finalFilename = filename;
    if (includeTimestamp) {
      const timestamp = new Date().toISOString().split('T')[0];
      const nameWithoutExt = filename.replace(/\.[^/.]+$/, '');
      const extension = filename.split('.').pop();
      finalFilename = `${nameWithoutExt}-${timestamp}.${extension}`;
    }

    // Criar blob e fazer download
    const blob = new Blob([csvContent], {
      type: `text/csv;charset=${encoding};`,
    });

    const link = document.createElement('a');

    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', finalFilename);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  }

  /**
   * Exporta dados para CSV com configuração completa
   */
  static exportToCSV(
    data: ExportableData[],
    columns: ExportColumn[],
    options: ExportOptions
  ): void {
    const csvContent = this.generateCSV(data, columns, options);
    this.downloadCSV(csvContent, options.filename, options);
  }

  /**
   * Exporta dados para Excel (.xlsx) com múltiplas abas
   */
  static exportToExcelSheets(
    sheets: ExportSheet[],
    options: ExportOptions
  ): void {
    const { includeTimestamp = true, useBrazilianFormat = true } = options;

    // Cria workbook
    const wb = XLSX.utils.book_new();

    sheets.forEach((sheet) => {
      const headers = sheet.columns.map((c) => c.label);

      const rows = sheet.data.map((row) => {
        return sheet.columns.map((col) => {
          let value = this.getNestedValue(row, col.key);
          if (col.formatter) {
            value = col.formatter(value);
          } else {
            value = this.formatValue(value, useBrazilianFormat);
          }
          return value;
        });
      });

      const aoa = [headers, ...rows];
      const ws = XLSX.utils.aoa_to_sheet(aoa);
      XLSX.utils.book_append_sheet(wb, ws, sheet.name);
    });

    // Nome do arquivo com timestamp, extensão .xlsx
    let filename = options.filename.endsWith('.xlsx')
      ? options.filename
      : `${options.filename.replace(/\.[^/.]+$/, '')}.xlsx`;

    if (includeTimestamp) {
      const timestamp = new Date().toISOString().split('T')[0];
      const nameWithoutExt = filename.replace(/\.[^/.]+$/, '');
      filename = `${nameWithoutExt}-${timestamp}.xlsx`;
    }

    XLSX.writeFile(wb, filename);
  }

  /**
   * Formatters pré-definidos para tipos comuns
   */
static formatters = {
  currency: (value: any) => {
    const num = Number(
      typeof value === 'string' ? value.replace(',', '.') : value
    );

    if (isNaN(num)) return 'R$ 0,00';

    return `R$ ${num.toFixed(2).replace('.', ',')}`;
  },

  percentage: (value: any) => {
    const num = Number(
      typeof value === 'string' ? value.replace(',', '.') : value
    );

    if (isNaN(num)) return '0%';

    return `${num.toFixed(2).replace('.', ',')}%`;
  },

  number: (value: any) => {
    const num = Number(
      typeof value === 'string' ? value.replace(',', '.') : value
    );

    if (isNaN(num)) return '0,00';

    return num.toFixed(2).replace('.', ',');
  },

  integer: (value: any) => {
    const num = Number(
      typeof value === 'string' ? value.replace(',', '.') : value
    );

    if (isNaN(num)) return '0';

    return Math.round(num).toString();
  },

  date: (value: any) => {
    if (!value) return '';
    const date = value instanceof Date ? value : new Date(value);
    return date.toLocaleDateString('pt-BR');
  },

  datetime: (value: any) => {
    if (!value) return '';
    const date = value instanceof Date ? value : new Date(value);
    return date.toLocaleString('pt-BR');
  },

  boolean: (value: any) => (value ? 'Sim' : 'Não'),

  text: (value: any) => {
    if (value == null) return '';
    return String(value).replace(/"/g, '""');
  },
};

}
