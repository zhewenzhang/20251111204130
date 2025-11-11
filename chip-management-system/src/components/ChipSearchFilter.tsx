import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChipQuery } from '@/types/chip';
import { Search, Filter, RotateCcw } from 'lucide-react';

interface ChipSearchFilterProps {
  onSearch: (query: ChipQuery) => void;
  isLoading?: boolean;
}

export function ChipSearchFilter({ onSearch, isLoading = false }: ChipSearchFilterProps) {
  const [searchQuery, setSearchQuery] = useState<ChipQuery>({
    page: 1,
    limit: 10,
    sortBy: 'updatedAt',
    sortOrder: 'desc'
  });

  // 更新查询参数
  const updateQuery = (key: keyof ChipQuery, value: any) => {
    setSearchQuery(prev => ({
      ...prev,
      [key]: value
    }));
  };

  // 执行搜索
  const handleSearch = () => {
    onSearch({
      ...searchQuery,
      page: 1 // 搜索时重置为第一页
    });
  };

  // 重置筛选条件
  const handleReset = () => {
    const defaultQuery: ChipQuery = {
      page: 1,
      limit: 10,
      sortBy: 'updatedAt',
      sortOrder: 'desc'
    };
    
    setSearchQuery(defaultQuery);
    onSearch(defaultQuery);
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Search className="h-5 w-5" />
          搜索与筛选
        </CardTitle>
        <CardDescription>
          根据条件筛选芯片数据
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* 芯片名称搜索 */}
          <div className="space-y-2">
            <Label htmlFor="name">芯片名称</Label>
            <Input
              id="name"
              placeholder="搜索芯片名称..."
              value={searchQuery.name || ''}
              onChange={(e) => updateQuery('name', e.target.value)}
            />
          </div>
          
          {/* 公司筛选 */}
          <div className="space-y-2">
            <Label htmlFor="company">公司</Label>
            <Input
              id="company"
              placeholder="输入公司名称..."
              value={searchQuery.company || ''}
              onChange={(e) => updateQuery('company', e.target.value)}
            />
          </div>
          
          {/* 应用领域筛选 */}
          <div className="space-y-2">
            <Label htmlFor="application">应用领域</Label>
            <Input
              id="application"
              placeholder="输入应用领域..."
              value={searchQuery.application || ''}
              onChange={(e) => updateQuery('application', e.target.value)}
            />
          </div>
          
          {/* 封装方式筛选 */}
          <div className="space-y-2">
            <Label htmlFor="packaging">封装方式</Label>
            <Select 
              value={searchQuery.packaging || 'all'} 
              onValueChange={(value) => updateQuery('packaging', value === 'all' ? undefined : value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="选择封装方式" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部</SelectItem>
                <SelectItem value="Chiplet">Chiplet</SelectItem>
                <SelectItem value="CoWoS">CoWoS</SelectItem>
                <SelectItem value="CPO">CPO</SelectItem>
                <SelectItem value="Normal">Normal</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-2 mt-4">
          <div className="flex gap-2">
            <Button 
              onClick={handleSearch}
              disabled={isLoading}
              className="flex items-center gap-2"
            >
              <Search className="h-4 w-4" />
              搜索
            </Button>
            
            <Button 
              variant="outline" 
              onClick={handleReset}
              className="flex items-center gap-2"
            >
              <RotateCcw className="h-4 w-4" />
              重置
            </Button>
          </div>
          
          <div className="flex gap-2 ml-auto">
            <Select 
              value={searchQuery.sortBy || 'updatedAt'} 
              onValueChange={(value) => updateQuery('sortBy', value)}
            >
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="updatedAt">更新时间</SelectItem>
                <SelectItem value="name">名称</SelectItem>
                <SelectItem value="company">公司</SelectItem>
                <SelectItem value="releaseDate">发布时间</SelectItem>
              </SelectContent>
            </Select>
            
            <Select 
              value={searchQuery.sortOrder || 'desc'} 
              onValueChange={(value) => updateQuery('sortOrder', value as 'asc' | 'desc')}
            >
              <SelectTrigger className="w-24">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="desc">降序</SelectItem>
                <SelectItem value="asc">升序</SelectItem>
              </SelectContent>
            </Select>
            
            <Button 
              variant="outline" 
              size="sm"
              onClick={handleSearch}
              className="flex items-center gap-2"
            >
              <Filter className="h-4 w-4" />
              应用排序
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}