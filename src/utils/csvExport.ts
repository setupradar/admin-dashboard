// src/utils/csvExport.ts

export interface CSVHeader {
  key: string;
  label: string;
}

/**
 * Escape CSV cell content
 */
const escapeCSV = (value: any): string => {
  if (value === null || value === undefined || value === '') {
    return '';
  }
  
  const stringValue = String(value);
  
  // Escape quotes and wrap in quotes if contains commas, quotes, or newlines
  const escapedValue = stringValue.replace(/"/g, '""');
  
  if (
    escapedValue.includes(',') || 
    escapedValue.includes('"') || 
    escapedValue.includes('\n') || 
    escapedValue.includes('\r')
  ) {
    return `"${escapedValue}"`;
  }
  
  return escapedValue;
};

/**
 * Get nested property value using dot notation
 */
const getNestedValue = (obj: Record<string, any>, path: string): any => {
  return path.split('.').reduce((current, key) => {
    return current && current[key] !== undefined ? current[key] : '';
  }, obj);
};

/**
 * Convert array of objects to CSV string
 */
export const convertToCSV = (
  data: Record<string, any>[],
  headers?: CSVHeader[]
): string => {
  if (!data || data.length === 0) {
    return '';
  }

  // Use provided headers or generate from first object
  const csvHeaders = headers || 
    Object.keys(data[0]).map(key => ({
      key,
      label: key
        .replace(/([A-Z])/g, ' $1')
        .replace(/^./, str => str.toUpperCase())
        .trim()
    }));

  // Create header row
  const headerRow = csvHeaders.map(header => escapeCSV(header.label)).join(',');

  // Create data rows
  const dataRows = data.map(item => {
    return csvHeaders.map(header => {
      const value = getNestedValue(item, header.key);
      return escapeCSV(value);
    }).join(',');
  });

  // Combine header and data rows
  return [headerRow, ...dataRows].join('\n');
};

/**
 * Trigger CSV file download
 */
export const downloadCSV = (csvContent: string, filename: string): void => {
  if (!csvContent) {
    console.warn('No CSV content to download');
    return;
  }

  // Create blob with BOM for Excel compatibility
  const BOM = '\uFEFF';
  const blob = new Blob([BOM + csvContent], { 
    type: 'text/csv;charset=utf-8;' 
  });

  // Create download link
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  // Generate filename with timestamp
  const timestamp = new Date().toISOString().split('T')[0];
  const fullFilename = `${filename}_${timestamp}.csv`;
  
  link.setAttribute('href', url);
  link.setAttribute('download', fullFilename);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  // Clean up
  URL.revokeObjectURL(url);
};

/**
 * Main export function
 */
export const exportToCSV = (
  data: Record<string, any>[],
  filename: string = 'export',
  headers?: CSVHeader[]
): boolean => {
  try {
    if (!data || data.length === 0) {
      console.warn('No data available for export');
      return false;
    }

    const csvContent = convertToCSV(data, headers);
    downloadCSV(csvContent, filename);
    return true;
  } catch (error) {
    console.error('Error exporting to CSV:', error);
    return false;
  }
};

/**
 * Create a reusable CSV export handler
 */
export const createCSVExportHandler = (
  data: Record<string, any>[],
  options: {
    filename?: string;
    headers?: CSVHeader[];
    transformData?: (data: Record<string, any>[]) => Record<string, any>[];
    onSuccess?: (filename: string, recordCount: number) => void;
    onError?: (error: Error) => void;
  } = {}
) => {
  return async (): Promise<boolean> => {
    const {
      filename = 'export',
      headers,
      transformData,
      onSuccess,
      onError
    } = options;

    try {
      if (!data || data.length === 0) {
        throw new Error('No data available for export');
      }

      // Apply transformation if provided
      const exportData = transformData ? transformData(data) : data;
      
      // Export to CSV
      const success = exportToCSV(exportData, filename, headers);
      
      if (success) {
        onSuccess?.(filename, exportData.length);
      } else {
        throw new Error('Failed to export CSV');
      }
      
      return success;
    } catch (error) {
      console.error('Error in CSV export:', error);
      onError?.(error as Error);
      return false;
    }
  };
};