export function cn(...classes: (string | undefined | false)[]): string {
  return classes.filter(Boolean).join(' ');
}

// Enhanced data parsing utilities
export const parseMongoValue = (value: any, defaultValue: any = 0): any => {
  if (value === null || value === undefined) return defaultValue;
  
  // Handle MongoDB number formats
  if (typeof value === 'object') {
    if (value.$numberInt) return parseInt(value.$numberInt);
    if (value.$numberDouble) return parseFloat(value.$numberDouble);
    if (value.$numberLong) return parseInt(value.$numberLong);
    if (value.$date) {
      if (typeof value.$date === 'string') {
        return new Date(value.$date).getTime();
      }
      if (value.$date.$numberLong) {
        return parseInt(value.$date.$numberLong);
      }
    }
  }
  
  // Handle direct values
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    const parsed = parseFloat(value);
    return isNaN(parsed) ? defaultValue : parsed;
  }
  
  return defaultValue;
};

export const parseMongoDate = (dateObj: any): number => {
  // For test status, we want topics to be open by default
  // Return a future date so tests appear as "open" unless explicitly locked
  const futureTime = Date.now() + (365 * 24 * 60 * 60 * 1000); // 1 year from now
  
  if (!dateObj) return futureTime;
  
  if (typeof dateObj === 'number') return dateObj;
  if (typeof dateObj === 'string') return new Date(dateObj).getTime();
  
  if (typeof dateObj === 'object') {
    if (dateObj.$date) {
      if (typeof dateObj.$date === 'string') {
        return new Date(dateObj.$date).getTime();
      }
      if (dateObj.$date.$numberLong) {
        return parseInt(dateObj.$date.$numberLong);
      }
    }
    if (dateObj.$numberLong) {
      return parseInt(dateObj.$numberLong);
    }
  }
  
  return futureTime; // Default to future date so tests appear open
};

export const formatPercentage = (value: number): string => {
  return `${value.toFixed(1)}%`;
};

export const formatNumber = (value: number): string => {
  return value.toLocaleString();
};

export const getPerformanceColor = (score: number): string => {
  if (score >= 85) return 'text-emerald-600';
  if (score >= 70) return 'text-blue-600';
  if (score >= 50) return 'text-amber-600';
  return 'text-orange-600';
};

export const getPerformanceBgColor = (score: number): string => {
  if (score >= 85) return 'bg-green-600';
  if (score >= 70) return 'bg-blue-600';
  if (score >= 50) return 'bg-yellow-600';
  return 'bg-orange-600';
};

export const exportToCSV = (data: any[], filename: string): void => {
  if (!data.length) return;
  
  const headers = Object.keys(data[0]);
  const csvContent = [
    headers.join(','),
    ...data.map(row => headers.map(header => `"${row[header] || ''}"`).join(','))
  ].join('\n');
  
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(link.href);
};