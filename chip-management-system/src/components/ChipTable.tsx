import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Chip, ChipQuery } from '@/types/chip';
import { Edit, Trash2, Eye, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';

interface ChipTableProps {
  data: Chip[];
  isLoading?: boolean;
  onEdit: (chip: Chip) => void;
  onDelete: (id: string) => void;
  onView: (chip: Chip) => void;
  onSort: (sortBy: string, sortOrder: 'asc' | 'desc') => void;
  currentSort?: { sortBy: string; sortOrder: 'asc' | 'desc' };
}

export function ChipTable({ 
  data, 
  isLoading = false, 
  onEdit, 
  onDelete, 
  onView,
  onSort,
  currentSort = { sortBy: 'updatedAt', sortOrder: 'desc' }
}: ChipTableProps) {
  
  // 处理排序
  const handleSort = (field: string) => {
    const sortOrder = currentSort.sortBy === field && currentSort.sortOrder === 'asc' ? 'desc' : 'asc';
    onSort(field, sortOrder);
  };

  // 获取排序图标
  const getSortIcon = (field: string) => {
    if (currentSort.sortBy !== field) {
      return <ArrowUpDown className="h-4 w-4 ml-1" />;
    }
    return currentSort.sortOrder === 'asc' 
      ? <ArrowUp className="h-4 w-4 ml-1" /> 
      : <ArrowDown className="h-4 w-4 ml-1" />;
  };

  // 格式化日期
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  };

  // 格式化尺寸显示
  const formatSize = (size: string) => {
    // 尝试匹配格式如 "50mmx50mm"
    const match = size.match(/^(\d+(?:\.\d+)?)mmx(\d+(?:\.\d+)?)mm$/i);
    if (match) {
      const length = parseFloat(match[1]);
      const width = parseFloat(match[2]);
      return `${length}×${width}mm`;
    }
    
    // 尝试匹配面积格式如 "814mm²"
    const areaMatch = size.match(/^(\d+(?:\.\d+)?)mm²$/i);
    if (areaMatch) {
      const area = parseFloat(areaMatch[1]);
      return `${area}mm²`;
    }
    
    return size;
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>芯片数据列表</CardTitle>
        <CardDescription>
          共 {data.length} 条记录
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead 
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => handleSort('name')}
                >
                  <div className="flex items-center">
                    芯片名称
                    {getSortIcon('name')}
                  </div>
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => handleSort('company')}
                >
                  <div className="flex items-center">
                    公司
                    {getSortIcon('company')}
                  </div>
                </TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => handleSort('application')}
                >
                  <div className="flex items-center">
                    应用
                    {getSortIcon('application')}
                  </div>
                </TableHead>
                <TableHead>尺寸</TableHead>
                <TableHead>制程</TableHead>
                <TableHead>封装</TableHead>
                <TableHead 
                  className="cursor-pointer hover:bg-muted/50"
                  onClick={() => handleSort('releaseDate')}
                >
                  <div className="flex items-center">
                    发布时间
                    {getSortIcon('releaseDate')}
                  </div>
                </TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={8} className="h-24 text-center">
                    加载中...
                  </TableCell>
                </TableRow>
              ) : data.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="h-24 text-center">
                    没有找到相关数据
                  </TableCell>
                </TableRow>
              ) : (
                data.map((chip) => (
                  <TableRow key={chip.id} className="hover:bg-muted/50">
                    <TableCell className="font-medium">{chip.name}</TableCell>
                    <TableCell>{chip.company}</TableCell>
                    <TableCell>{chip.application}</TableCell>
                    <TableCell>{formatSize(chip.size)}</TableCell>
                    <TableCell>{chip.process}</TableCell>
                    <TableCell>
                      <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">
                        {chip.packaging}
                      </span>
                    </TableCell>
                    <TableCell>{formatDate(chip.releaseDate)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onView(chip)}
                          className="h-8 w-8 p-0"
                        >
                          <Eye className="h-4 w-4" />
                          <span className="sr-only">查看</span>
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onEdit(chip)}
                          className="h-8 w-8 p-0"
                        >
                          <Edit className="h-4 w-4" />
                          <span className="sr-only">编辑</span>
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onDelete(chip.id || '')}
                          className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                          <span className="sr-only">删除</span>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}