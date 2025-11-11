import { Chip, ChipQuery, ChipQueryResult } from '@/types/chip';
import { supabase } from '@/lib/supabase';

// 数据库与前端数据模型的映射
const mapToChipModel = (dbChip: any): Chip => ({
  id: dbChip.id,
  company: dbChip.company,
  application: dbChip.application,
  name: dbChip.name,
  size: dbChip.size,
  process: dbChip.process,
  packaging: dbChip.packaging,
  releaseDate: dbChip.release_date,
  notes: dbChip.notes || '',
  createdAt: dbChip.created_at,
  updatedAt: dbChip.updated_at
});

const mapToDbModel = (chip: Partial<Chip>, forInsert: boolean = false): any => {
  const dbData: any = {
    company: chip.company,
    application: chip.application,
    name: chip.name,
    size: chip.size,
    process: chip.process,
    packaging: chip.packaging,
    release_date: chip.releaseDate,
    notes: chip.notes
  };
  
  // 如果是插入操作，不要包含 id 字段，让数据库自动生成
  if (!forInsert && chip.id) {
    dbData.id = chip.id;
  }
  
  return dbData;
};

// 真实的Supabase数据库服务
export const chipService = {
  // 获取芯片列表
  getChips: async (query: ChipQuery = {}): Promise<ChipQueryResult> => {
    const {
      page = 1,
      limit = 10,
      sortBy = 'updated_at',
      sortOrder = 'desc',
      company,
      application,
      packaging,
      name
    } = query;
    
    let supabaseQuery = supabase
      .from('chips')
      .select('*', { count: 'exact' });
    
    // 应用筛选条件
    if (company) {
      supabaseQuery = supabaseQuery.ilike('company', `%${company}%`);
    }
    
    if (application) {
      supabaseQuery = supabaseQuery.ilike('application', `%${application}%`);
    }
    
    if (packaging) {
      supabaseQuery = supabaseQuery.eq('packaging', packaging);
    }
    
    if (name) {
      supabaseQuery = supabaseQuery.ilike('name', `%${name}%`);
    }
    
    // 分页
    const offset = (page - 1) * limit;
    supabaseQuery = supabaseQuery.range(offset, offset + limit - 1);
    
    // 排序
    supabaseQuery = supabaseQuery.order(sortBy, { ascending: sortOrder === 'asc' });
    
    const { data, error, count } = await supabaseQuery;
    
    if (error) {
      console.error('获取芯片数据失败:', error);
      throw new Error(`获取芯片数据失败: ${error.message}`);
    }
    
    const total = count || 0;
    const totalPages = Math.ceil(total / limit);
    
    return {
      data: data ? data.map(mapToChipModel) : [],
      total,
      page,
      limit,
      totalPages
    };
  },
  
  // 获取单个芯片详情
  getChipById: async (id: string): Promise<Chip | null> => {
    const { data, error } = await supabase
      .from('chips')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) {
      console.error('获取芯片详情失败:', error);
      return null;
    }
    
    return data ? mapToChipModel(data) : null;
  },
  
  // 创建新芯片
  createChip: async (chipData: Omit<Chip, 'id' | 'createdAt' | 'updatedAt'>): Promise<Chip> => {
    const dbData = mapToDbModel(chipData, true); // 设置为插入模式，不包含 id
    
    console.log('创建芯片数据:', dbData);
    
    const { data, error } = await supabase
      .from('chips')
      .insert([dbData])
      .select()
      .single();
    
    if (error) {
      console.error('创建芯片失败:', error);
      throw new Error(`创建芯片失败: ${error.message}`);
    }
    
    console.log('创建成功，返回数据:', data);
    return mapToChipModel(data);
  },
  
  // 更新芯片信息
  updateChip: async (id: string, updates: Partial<Chip>): Promise<Chip | null> => {
    const dbData = mapToDbModel(updates, false); // 更新模式，可以包含 id
    
    // 打印调试信息
    console.log('更新芯片ID:', id);
    console.log('更新数据:', dbData);
    
    const { data, error } = await supabase
      .from('chips')
      .update(dbData)
      .eq('id', id)
      .select()
      .single();
    
    if (error) {
      console.error('更新芯片失败:', error);
      throw new Error(`更新芯片失败: ${error.message}`);
    }
    
    console.log('更新成功，返回数据:', data);
    return data ? mapToChipModel(data) : null;
  },
  
  // 删除芯片
  deleteChip: async (id: string): Promise<boolean> => {
    const { error } = await supabase
      .from('chips')
      .delete()
      .eq('id', id);
    
    if (error) {
      console.error('删除芯片失败:', error);
      throw new Error(`删除芯片失败: ${error.message}`);
    }
    
    return true;
  },
  
  // 导出数据为JSON
  exportData: async (format: 'json' | 'csv', query?: ChipQuery): Promise<string> => {
    let supabaseQuery = supabase
      .from('chips')
      .select('*');
    
    // 如果提供了查询参数，应用筛选条件
    if (query) {
      const { company, application, packaging, name } = query;
      
      if (company) {
        supabaseQuery = supabaseQuery.ilike('company', `%${company}%`);
      }
      
      if (application) {
        supabaseQuery = supabaseQuery.ilike('application', `%${application}%`);
      }
      
      if (packaging) {
        supabaseQuery = supabaseQuery.eq('packaging', packaging);
      }
      
      if (name) {
        supabaseQuery = supabaseQuery.ilike('name', `%${name}%`);
      }
    }
    
    const { data, error } = await supabaseQuery;
    
    if (error) {
      console.error('导出数据失败:', error);
      throw new Error(`导出数据失败: ${error.message}`);
    }
    
    const chips = data ? data.map(mapToChipModel) : [];
    
    if (format === 'json') {
      return JSON.stringify(chips, null, 2);
    }
    
    // CSV格式
    const headers = ['ID', '公司', '应用', '名称', '尺寸', '制程', '封装方式', '发布时间', '备注'];
    const csvRows = [
      headers.join(','),
      ...chips.map(chip => [
        chip.id,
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
  }
};