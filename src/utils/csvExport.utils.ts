
export interface CSVHeader {
  key: string;
  label: string;
}
const escapeCSV = (value: any): string => {
  if (value === null || value === undefined || value === '') {
    return '';
  }
  const stringValue = String(value);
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

const getNestedValue = (obj: Record<string, any>, path: string): any => {
  return path.split('.').reduce((current, key) => {
    return current && current[key] !== undefined ? current[key] : '';
  }, obj);
};

export const convertToCSV = (
  data: Record<string, any>[],
  headers?: CSVHeader[]
): string => {
  if (!data || data.length === 0) {
    return '';
  }
  const csvHeaders = headers || 
    Object.keys(data[0]).map(key => ({
      key,
      label: key
        .replace(/([A-Z])/g, ' $1')
        .replace(/^./, str => str.toUpperCase())
        .trim()
    }));

  const headerRow = csvHeaders.map(header => escapeCSV(header.label)).join(',');

  const dataRows = data.map(item => {
    return csvHeaders.map(header => {
      const value = getNestedValue(item, header.key);
      return escapeCSV(value);
    }).join(',');
  });

  return [headerRow, ...dataRows].join('\n');
};
export const downloadCSV = (csvContent: string, filename: string): void => {
  if (!csvContent) {
    console.warn('No CSV content to download');
    return;
  }

  const BOM = '\uFEFF';
  const blob = new Blob([BOM + csvContent], { 
    type: 'text/csv;charset=utf-8;' 
  });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  const timestamp = new Date().toISOString().split('T')[0];
  const fullFilename = `${filename}_${timestamp}.csv`;
  
  link.setAttribute('href', url);
  link.setAttribute('download', fullFilename);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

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
      const exportData = transformData ? transformData(data) : data;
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