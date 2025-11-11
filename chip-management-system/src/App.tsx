import { useState, useEffect } from 'react';
import { AppHeader } from '@/components/AppHeader';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { ChipForm } from '@/components/ChipForm';
import { ChipSearchFilter } from '@/components/ChipSearchFilter';
import { ChipTable } from '@/components/ChipTable';
import { ChipDetail } from '@/components/ChipDetail';
import { DataExport } from '@/components/DataExport';
import { Pagination } from '@/components/Pagination';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Chip, ChipQuery, ChipFormData, ChipQueryResult } from '@/types/chip';
import { chipService } from '@/utils/chipService';
import { exportToExcel, exportToCSV } from '@/utils/exportService';
import { ArrowUp } from 'lucide-react';

function AppContent() {
  // 状态管理
  const [currentView, setCurrentView] = useState<'list' | 'add' | 'edit' | 'detail' | 'search' | 'export'>('list');
  const [selectedChip, setSelectedChip] = useState<Chip | null>(null);
  const [chipData, setChipData] = useState<ChipQueryResult>({
    data: [],
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0
  });
  const [currentQuery, setCurrentQuery] = useState<ChipQuery>({
    page: 1,
    limit: 10,
    sortBy: 'updatedAt',
    sortOrder: 'desc'
  });
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('list');
  const [showScrollTop, setShowScrollTop] = useState(false);

  // 监听滚动事件
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // 加载芯片数据
  const loadChips = async (query: ChipQuery = currentQuery) => {
    setIsLoading(true);
    try {
      // 将前端字段名映射到数据库字段名
      const fieldMap: Record<string, string> = {
        'updatedAt': 'updated_at',
        'createdAt': 'created_at',
        'releaseDate': 'release_date'
      };
      
      const dbQuery = { 
        ...query, 
        sortBy: fieldMap[query.sortBy || 'updatedAt'] || query.sortBy 
      };
      
      const result = await chipService.getChips(dbQuery);
      setChipData(result);
      setCurrentQuery(query);
    } catch (error) {
      console.error('加载芯片数据失败:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // 初始加载
  useEffect(() => {
    loadChips();
  }, []);

  // 处理添加芯片
  const handleAddChip = async (data: ChipFormData) => {
    setIsLoading(true);
    try {
      await chipService.createChip(data);
      await loadChips(currentQuery);
      setCurrentView('list');
      setActiveTab('list');
    } catch (error) {
      console.error('添加芯片失败:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // 处理编辑芯片
  const handleEditChip = async (data: ChipFormData) => {
    if (!selectedChip?.id) return;
    
    setIsLoading(true);
    try {
      await chipService.updateChip(selectedChip.id, data);
      await loadChips(currentQuery);
      setCurrentView('list');
      setActiveTab('list');
      setSelectedChip(null);
    } catch (error) {
      console.error('更新芯片失败:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // 处理删除芯片
  const handleDeleteChip = async (id: string) => {
    if (!window.confirm('确定要删除这条芯片记录吗？')) return;
    
    setIsLoading(true);
    try {
      await chipService.deleteChip(id);
      await loadChips(currentQuery);
    } catch (error) {
      console.error('删除芯片失败:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // 处理查看芯片详情
  const handleViewChip = (chip: Chip) => {
    setSelectedChip(chip);
    setCurrentView('detail');
  };

  // 处理编辑按钮点击
  const handleEditClick = (chip: Chip) => {
    setSelectedChip(chip);
    setCurrentView('edit');
    setActiveTab('form');
  };

  // 处理搜索
  const handleSearch = (query: ChipQuery) => {
    loadChips(query);
    setCurrentView('list');
    setActiveTab('list');
  };

  // 处理排序
  const handleSort = (sortBy: string, sortOrder: 'asc' | 'desc') => {
    // 将前端字段名映射到数据库字段名
    const fieldMap: Record<string, string> = {
      'updatedAt': 'updated_at',
      'createdAt': 'created_at',
      'releaseDate': 'release_date'
    };
    const dbSortBy = fieldMap[sortBy] || sortBy;
    const newQuery = { ...currentQuery, sortBy: dbSortBy, sortOrder };
    loadChips(newQuery);
  };

  // 处理分页
  const handlePageChange = (page: number) => {
    const newQuery = { ...currentQuery, page };
    loadChips(newQuery);
  };

  // 处理每页数量变化
  const handleLimitChange = (limit: number) => {
    const newQuery = { ...currentQuery, limit, page: 1 };
    loadChips(newQuery);
  };

  // 处理导出
  const handleExport = async (format: 'csv' | 'json', query?: ChipQuery) => {
    setIsLoading(true);
    try {
      const dataString = await chipService.exportData(format, query);
      
      if (format === 'csv') {
        exportToCSV(JSON.parse(dataString) as Chip[]);
      } else {
        // 创建并下载JSON文件
        const blob = new Blob([dataString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'chips-data.json';
        link.click();
        URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error('导出失败:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // 处理导航
  const handleNavigation = {
    addNew: () => {
      setSelectedChip(null);
      setCurrentView('add');
      setActiveTab('form');
    },
    search: () => {
      setCurrentView('search');
      setActiveTab('search');
    },
    export: () => {
      setCurrentView('export');
      setActiveTab('export');
    }
  };

  // 滚动到顶部
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // 取消表单
  const handleCancel = () => {
    setCurrentView('list');
    setActiveTab('list');
    setSelectedChip(null);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* 头部导航 */}
      <AppHeader 
        onAddNew={handleNavigation.addNew}
        onSearch={handleNavigation.search}
        onExport={handleNavigation.export}
        activeSection={currentView}
      />

      <main className="container mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="list">芯片列表</TabsTrigger>
            <TabsTrigger value="form">{selectedChip ? '编辑芯片' : '添加芯片'}</TabsTrigger>
            <TabsTrigger value="search">搜索筛选</TabsTrigger>
            <TabsTrigger value="export">数据导出</TabsTrigger>
          </TabsList>

          {/* 芯片列表 */}
          <TabsContent value="list" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">芯片列表</h2>
              <Button onClick={handleNavigation.addNew} className="bg-primary hover:bg-primary/90 text-primary-foreground">
                添加新芯片
              </Button>
            </div>

            <ChipTable
              data={chipData.data}
              isLoading={isLoading}
              onEdit={handleEditClick}
              onDelete={handleDeleteChip}
              onView={handleViewChip}
              onSort={handleSort}
              currentSort={{
                sortBy: currentQuery.sortBy || 'updatedAt',
                sortOrder: (currentQuery.sortOrder as 'asc' | 'desc') || 'desc'
              }}
            />

            <Pagination
              currentPage={chipData.page}
              totalPages={chipData.totalPages}
              total={chipData.total}
              limit={chipData.limit}
              onPageChange={handlePageChange}
              onLimitChange={handleLimitChange}
              isLoading={isLoading}
            />
          </TabsContent>

          {/* 添加/编辑表单 */}
          <TabsContent value="form">
            <ChipForm
              chip={selectedChip || undefined}
              onSubmit={selectedChip ? handleEditChip : handleAddChip}
              onCancel={handleCancel}
              isLoading={isLoading}
            />
          </TabsContent>

          {/* 搜索筛选 */}
          <TabsContent value="search">
            <ChipSearchFilter onSearch={handleSearch} isLoading={isLoading} />
            
            {currentQuery && (
              <div className="mt-6">
                <ChipTable
                  data={chipData.data}
                  isLoading={isLoading}
                  onEdit={handleEditClick}
                  onDelete={handleDeleteChip}
                  onView={handleViewChip}
                  onSort={handleSort}
                  currentSort={{
                    sortBy: currentQuery.sortBy || 'updatedAt',
                    sortOrder: (currentQuery.sortOrder as 'asc' | 'desc') || 'desc'
                  }}
                />
                
                <Pagination
                  currentPage={chipData.page}
                  totalPages={chipData.totalPages}
                  total={chipData.total}
                  limit={chipData.limit}
                  onPageChange={handlePageChange}
                  onLimitChange={handleLimitChange}
                  isLoading={isLoading}
                />
              </div>
            )}
          </TabsContent>

          {/* 数据导出 */}
          <TabsContent value="export">
            <DataExport
              data={chipData.data}
              onExport={handleExport}
              currentQuery={currentQuery}
              isLoading={isLoading}
            />
          </TabsContent>
        </Tabs>
      </main>

      {/* 芯片详情对话框 */}
      <Dialog open={currentView === 'detail'} onOpenChange={() => setCurrentView('list')}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>芯片详情</DialogTitle>
          </DialogHeader>
          {selectedChip && <ChipDetail chip={selectedChip} />}
        </DialogContent>
      </Dialog>

      {/* 回到顶部按钮 */}
      {showScrollTop && (
        <Button
          onClick={scrollToTop}
          size="icon"
          className="fixed bottom-6 right-6 rounded-full shadow-lg bg-primary hover:bg-primary/90 text-primary-foreground"
        >
          <ArrowUp className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

export default App;