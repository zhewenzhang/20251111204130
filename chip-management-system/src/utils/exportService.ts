import { Chip, ChipQuery } from '@/types/chip';

// 导出数据为Excel
export const exportToExcel = (data: Chip[]): void => {
  // 简单实现：创建CSV格式的数据并下载
  const csvContent = convertToCSV(data);
  downloadFile(csvContent, 'chips-data.csv', 'text/csv');
};

// 导出数据为CSV
export const exportToCSV = (data: Chip[]): void => {
  const csvContent = convertToCSV(data);
  downloadFile(csvContent, 'chips-data.csv', 'text/csv');
};

// 将芯片数据转换为CSV格式
const convertToCSV = (data: Chip[]): string => {
  const headers = ['ID', '公司', '应用', '名称', '尺寸', '制程', '封装方式', '发布时间', '备注'];
  const csvRows = [
    headers.join(','),
    ...data.map(chip => [
      chip.id || '',
      chip.company,
      chip.application,
      chip.name,
      chip.size,
      chip.process,
      chip.packaging,
      chip.releaseDate,
      chip.notes || ''
    ].map(field => `"${field}"`).join(','))
  ];
  
  return csvRows.join('\n');
};

// 下载文件
const downloadFile = (content: string, filename: string, contentType: string): void => {
  const blob = new Blob([content], { type: contentType });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  URL.revokeObjectURL(url);
};

// 验证尺寸格式 (如50mmx50mm)
export const validateSizeFormat = (size: string): boolean => {
  // 正则表达式匹配格式：数字+单位+数字+单位，如 50mmx50mm, 10cm×20cm
  const sizeRegex = /^\d+(\.\d+)?(mm|cm|nm|µm|um)x\d+(\.\d+)?(mm|cm|nm|µm|um)$/i;
  return sizeRegex.test(size);
};