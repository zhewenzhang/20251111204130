import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Chip, ChipFormData } from '@/types/chip';
import { validateSizeFormat } from '@/utils/exportService';

interface ChipFormProps {
  chip?: Chip;
  onSubmit: (data: ChipFormData) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function ChipForm({ chip, onSubmit, onCancel, isLoading = false }: ChipFormProps) {
  const [formData, setFormData] = useState<ChipFormData>({
    company: '',
    application: '',
    name: '',
    size: '',
    process: '',
    packaging: 'Normal',
    releaseDate: '',
    notes: ''
  });
  
  // 拆分尺寸为长和宽
  const [sizeLength, setSizeLength] = useState('');
  const [sizeWidth, setSizeWidth] = useState('');
  
  const [errors, setErrors] = useState<Record<string, string>>({});

  // 如果有芯片数据，初始化表单
  useEffect(() => {
    if (chip) {
      setFormData({
        company: chip.company || '',
        application: chip.application || '',
        name: chip.name || '',
        size: chip.size || '',
        process: chip.process || '',
        packaging: chip.packaging || 'Normal',
        releaseDate: chip.releaseDate || '',
        notes: chip.notes || ''
      });
      
      // 如果有尺寸数据，解析为长和宽
      if (chip.size) {
        // 尝试匹配 "50mmx50mm" 格式
        const match = chip.size.match(/^(\d+(?:\.\d+)?)mmx(\d+(?:\.\d+)?)mm$/i);
        if (match) {
          setSizeLength(match[1]);
          setSizeWidth(match[2]);
        } else {
          // 如果是面积格式如 "814mm²"，清空长宽字段
          setSizeLength('');
          setSizeWidth('');
        }
      }
    }
  }, [chip]);

  // 处理输入变化
  const handleChange = (field: keyof ChipFormData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // 清除该字段的错误信息
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  // 验证表单
  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.company.trim()) {
      newErrors.company = '公司名称不能为空';
    }
    
    if (!formData.application.trim()) {
      newErrors.application = '应用领域不能为空';
    }
    
    if (!formData.name.trim()) {
      newErrors.name = '芯片名称不能为空';
    }
    
    // 如果用户输入了新的长宽，则验证它们
    if (sizeLength || sizeWidth) {
      if (!sizeLength || !sizeWidth) {
        newErrors.size = '请输入芯片的长度和宽度';
      } else if (isNaN(Number(sizeLength)) || isNaN(Number(sizeWidth)) || 
                 Number(sizeLength) <= 0 || Number(sizeWidth) <= 0) {
        newErrors.size = '尺寸必须为正数';
      }
    } else if (!chip || !chip.size) {
      // 如果是新增记录，且用户没有输入长宽
      newErrors.size = '请输入芯片的长度和宽度';
    }
    // 如果是编辑现有记录，且原有格式是面积格式，则不需要验证
    
    if (!formData.process.trim()) {
      newErrors.process = '制程不能为空';
    }
    
    if (!formData.releaseDate) {
      newErrors.releaseDate = '发布时间不能为空';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // 提交表单
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // 如果是编辑模式，且用户没有输入新的长宽，但原数据是面积格式
    if (chip && !sizeLength && !sizeWidth && chip.size && chip.size.includes('mm²')) {
      // 保留原有的面积格式
      const submitData = {
        ...formData,
        size: chip.size
      };
      console.log('提交数据（保留原尺寸格式）:', submitData);
      onSubmit(submitData);
    } else if (validateForm()) {
      // 如果用户输入了新的长宽，确保使用新的格式
      let updatedFormData = { ...formData };
      if (sizeLength && sizeWidth) {
        updatedFormData.size = `${sizeLength}mmx${sizeWidth}mm`;
      }
      console.log('提交数据（新格式）:', updatedFormData);
      onSubmit(updatedFormData);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>{chip ? '编辑芯片信息' : '添加新芯片'}</CardTitle>
        <CardDescription>
          {chip ? '更新芯片的基本信息' : '填写芯片的详细资料'}
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="company">IC公司 *</Label>
              <Input
                id="company"
                placeholder="例如：NVIDIA、AMD、Intel"
                value={formData.company}
                onChange={(e) => handleChange('company', e.target.value)}
                className={errors.company ? 'border-red-500' : ''}
              />
              {errors.company && (
                <p className="text-sm text-red-500">{errors.company}</p>
              )}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="application">芯片应用 *</Label>
              <Input
                id="application"
                placeholder="例如：AI计算、服务器、图形处理"
                value={formData.application}
                onChange={(e) => handleChange('application', e.target.value)}
                className={errors.application ? 'border-red-500' : ''}
              />
              {errors.application && (
                <p className="text-sm text-red-500">{errors.application}</p>
              )}
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="name">芯片名称 *</Label>
            <Input
              id="name"
              placeholder="例如：H100、MI300X、Xeon Max"
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              className={errors.name ? 'border-red-500' : ''}
            />
            {errors.name && (
              <p className="text-sm text-red-500">{errors.name}</p>
            )}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>尺寸 *</Label>
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <Input
                    id="sizeLength"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="长度"
                    value={sizeLength}
                    onChange={(e) => {
                      setSizeLength(e.target.value);
                      // 更新尺寸字段
                      if (e.target.value && sizeWidth) {
                        handleChange('size', `${e.target.value}mmx${sizeWidth}mm`);
                      } else {
                        handleChange('size', '');
                      }
                    }}
                    className={errors.size ? 'border-red-500' : ''}
                  />
                </div>
                <span className="text-sm font-medium">mm</span>
                <span className="text-sm font-medium">×</span>
                <div className="flex-1">
                  <Input
                    id="sizeWidth"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="宽度"
                    value={sizeWidth}
                    onChange={(e) => {
                      setSizeWidth(e.target.value);
                      // 更新尺寸字段
                      if (sizeLength && e.target.value) {
                        handleChange('size', `${sizeLength}mmx${e.target.value}mm`);
                      } else {
                        handleChange('size', '');
                      }
                    }}
                    className={errors.size ? 'border-red-500' : ''}
                  />
                </div>
                <span className="text-sm font-medium">mm</span>
              </div>
              {errors.size && (
                <p className="text-sm text-red-500">{errors.size}</p>
              )}
              <p className="text-xs text-muted-foreground">
                请分别输入长度和宽度（单位：毫米）
              </p>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="process">制程 *</Label>
              <Input
                id="process"
                placeholder="例如：4nm、5nm、7nm、Intel 7"
                value={formData.process}
                onChange={(e) => handleChange('process', e.target.value)}
                className={errors.process ? 'border-red-500' : ''}
              />
              {errors.process && (
                <p className="text-sm text-red-500">{errors.process}</p>
              )}
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="packaging">封装方式 *</Label>
              <Select 
                value={formData.packaging} 
                onValueChange={(value) => handleChange('packaging', value as any)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="选择封装方式" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Chiplet">Chiplet</SelectItem>
                  <SelectItem value="CoWoS">CoWoS</SelectItem>
                  <SelectItem value="CPO">CPO</SelectItem>
                  <SelectItem value="Normal">Normal</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="releaseDate">发布时间 *</Label>
              <Input
                id="releaseDate"
                type="date"
                value={formData.releaseDate}
                onChange={(e) => handleChange('releaseDate', e.target.value)}
                className={errors.releaseDate ? 'border-red-500' : ''}
              />
              {errors.releaseDate && (
                <p className="text-sm text-red-500">{errors.releaseDate}</p>
              )}
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="notes">备注</Label>
            <Textarea
              id="notes"
              placeholder="芯片的其他信息或特点..."
              value={formData.notes}
              onChange={(e) => handleChange('notes', e.target.value)}
              rows={3}
            />
          </div>
        </CardContent>
        
        <CardFooter className="flex justify-between">
          <Button 
            type="button" 
            variant="outline" 
            onClick={onCancel}
            disabled={isLoading}
          >
            取消
          </Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? '保存中...' : (chip ? '更新' : '添加')}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}