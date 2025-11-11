import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Chip, ChipQuery } from '@/types/chip';
import { Download, FileSpreadsheet, FileText } from 'lucide-react';

interface DataExportProps {
  data: Chip[];
  onExport: (format: 'csv' | 'json', query?: ChipQuery) => Promise<void>;
  currentQuery?: ChipQuery;
  isLoading?: boolean;
}

export function DataExport({ 
  data, 
  onExport, 
  currentQuery, 
  isLoading = false 
}: DataExportProps) {
  const [exportFormat, setExportFormat] = useState<'csv' | 'json'>('csv');
  const [exportScope, setExportScope] = useState<'current' | 'filtered'>('current');

  // 处理导出
  const handleExport = async () => {
    try {
      const query = exportScope === 'filtered' ? currentQuery : undefined;
      await onExport(exportFormat, query);
    } catch (error) {
      console.error('导出失败:', error);
    }
  };

  // 获取导出选项描述
  const getExportDescription = () => {
    if (exportScope === 'current') {
      return `导出当前页面的 ${data.length} 条记录`;
    } else {
      return '导出符合筛选条件的所有记录';
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Download className="h-5 w-5" />
          数据导出
        </CardTitle>
        <CardDescription>
          将芯片数据导出为Excel兼容的CSV或JSON格式
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* 导出格式选择 */}
          <div className="space-y-2">
            <div className="text-sm font-medium">导出格式</div>
            <Select value={exportFormat} onValueChange={(value: 'csv' | 'json') => setExportFormat(value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="csv">
                  <div className="flex items-center gap-2">
                    <FileSpreadsheet className="h-4 w-4" />
                    CSV格式 (Excel兼容)
                  </div>
                </SelectItem>
                <SelectItem value="json">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    JSON格式 (数据交换)
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          {/* 导出范围选择 */}
          <div className="space-y-2">
            <div className="text-sm font-medium">导出范围</div>
            <Select value={exportScope} onValueChange={(value: 'current' | 'filtered') => setExportScope(value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="current">当前页面数据</SelectItem>
                <SelectItem value="filtered">筛选后的全部数据</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        
        <div className="bg-muted/50 p-3 rounded-md">
          <p className="text-sm">{getExportDescription()}</p>
        </div>
        
        <Button 
          onClick={handleExport}
          disabled={isLoading || data.length === 0}
          className="w-full sm:w-auto"
        >
          {isLoading ? '导出中...' : (
            <>
              <Download className="h-4 w-4 mr-2" />
              导出数据
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}