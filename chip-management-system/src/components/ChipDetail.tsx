import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Chip } from '@/types/chip';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';

interface ChipDetailProps {
  chip: Chip;
}

export function ChipDetail({ chip }: ChipDetailProps) {
  // 格式化日期
  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'yyyy年MM月dd日', { locale: zhCN });
    } catch {
      return dateString;
    }
  };

  // 格式化尺寸显示
  const formatSize = (size: string) => {
    // 尝试匹配格式如 "50mmx50mm"
    const match = size.match(/^(\d+(?:\.\d+)?)mmx(\d+(?:\.\d+)?)mm$/i);
    if (match) {
      const length = parseFloat(match[1]);
      const width = parseFloat(match[2]);
      // 计算面积（mm²）
      const area = (length * width).toFixed(2);
      return (
        <div className="text-right">
          <div>{length}mm × {width}mm</div>
          <div className="text-sm text-muted-foreground">面积: {area}mm²</div>
        </div>
      );
    }
    
    // 尝试匹配面积格式如 "814mm²"
    const areaMatch = size.match(/^(\d+(?:\.\d+)?)mm²$/i);
    if (areaMatch) {
      const area = parseFloat(areaMatch[1]);
      return <span>{area}mm²</span>;
    }
    
    return size;
  };

  // 获取封装方式的显示样式
  const getPackagingStyle = (packaging: string) => {
    switch (packaging) {
      case 'Chiplet':
        return 'bg-blue-100 text-blue-800';
      case 'CoWoS':
        return 'bg-green-100 text-green-800';
      case 'CPO':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card className="w-full max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          {chip.name}
          <span className={`px-3 py-1 text-sm rounded-full ${getPackagingStyle(chip.packaging)}`}>
            {chip.packaging}
          </span>
        </CardTitle>
        <CardDescription>
          {chip.company} - {chip.application}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 基本信息 */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">基本信息</h3>
            
            <div className="space-y-2">
              <div className="flex justify-between py-2 border-b">
                <span className="font-medium text-muted-foreground">IC公司</span>
                <span>{chip.company}</span>
              </div>
              
              <div className="flex justify-between py-2 border-b">
                <span className="font-medium text-muted-foreground">芯片应用</span>
                <span>{chip.application}</span>
              </div>
              
              <div className="flex justify-between py-2 border-b">
                <span className="font-medium text-muted-foreground">芯片名称</span>
                <span>{chip.name}</span>
              </div>
              
              <div className="flex justify-between py-2 border-b">
                <span className="font-medium text-muted-foreground">封装方式</span>
                <span>{chip.packaging}</span>
              </div>
            </div>
          </div>
          
          {/* 技术规格 */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">技术规格</h3>
            
            <div className="space-y-2">
              <div className="flex justify-between py-2 border-b">
                <span className="font-medium text-muted-foreground">尺寸</span>
                <span>{formatSize(chip.size)}</span>
              </div>
              
              <div className="flex justify-between py-2 border-b">
                <span className="font-medium text-muted-foreground">制程</span>
                <span>{chip.process}</span>
              </div>
              
              <div className="flex justify-between py-2 border-b">
                <span className="font-medium text-muted-foreground">发布时间</span>
                <span>{formatDate(chip.releaseDate)}</span>
              </div>
              
              <div className="flex justify-between py-2 border-b">
                <span className="font-medium text-muted-foreground">更新时间</span>
                <span>{chip.updatedAt ? formatDate(chip.updatedAt) : '未知'}</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* 备注 */}
        {chip.notes && (
          <div className="space-y-2">
            <h3 className="text-lg font-semibold">备注</h3>
            <div className="p-4 bg-muted/50 rounded-md">
              <p className="whitespace-pre-wrap">{chip.notes}</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}