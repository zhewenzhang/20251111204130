import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { Plus, Database, Search, Download, Menu, X } from 'lucide-react';

interface AppHeaderProps {
  onAddNew: () => void;
  onSearch: () => void;
  onExport: () => void;
  activeSection?: 'list' | 'search' | 'export';
}

export function AppHeader({ onAddNew, onSearch, onExport, activeSection = 'list' }: AppHeaderProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  return (
    <header className="bg-header text-header shadow-lg sticky top-0 z-40 border-b border-header">
      <div className="container mx-auto px-4 py-4">
        <div className="flex justify-between items-center">
          {/* Logo和标题 */}
          <div className="flex items-center space-x-4">
            <Database className="h-8 w-8" />
            <div>
              <h1 className="text-2xl font-bold">芯片资料管理系统</h1>
              <p className="text-muted-foreground/80 text-sm">Chip Data Management System</p>
            </div>
          </div>

          {/* 桌面端导航 */}
          <nav className="hidden md:flex items-center space-x-2">
            <Button
              variant={activeSection === 'list' ? 'default' : 'outline'}
              className="text-header hover:bg-primary/20 border-header"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            >
              列表
            </Button>
            <Button
              variant={activeSection === 'search' ? 'default' : 'outline'}
              className="text-header hover:bg-primary/20 border-header"
              onClick={onSearch}
            >
              <Search className="h-4 w-4 mr-2" />
              搜索
            </Button>
            <Button
              variant={activeSection === 'export' ? 'default' : 'outline'}
              className="text-header hover:bg-primary/20 border-header"
              onClick={onExport}
            >
              <Download className="h-4 w-4 mr-2" />
              导出
            </Button>
            <ThemeToggle />
            <Button
              onClick={onAddNew}
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              <Plus className="h-4 w-4 mr-2" />
              添加芯片
            </Button>
          </nav>

          {/* 移动端菜单按钮 */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden text-header hover:bg-primary/20"
            onClick={toggleMobileMenu}
          >
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </Button>
        </div>

        {/* 移动端菜单 */}
        {isMobileMenuOpen && (
          <div className="md:hidden mt-4 pb-2">
            <Card className="bg-primary/10 backdrop-blur-sm border-header">
              <CardContent className="p-2 space-y-2">
                <Button
                  variant={activeSection === 'list' ? 'default' : 'ghost'}
                  className="w-full justify-start text-header hover:bg-primary/20"
                  onClick={() => {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                    setIsMobileMenuOpen(false);
                  }}
                >
                  列表
                </Button>
                <Button
                  variant={activeSection === 'search' ? 'default' : 'ghost'}
                  className="w-full justify-start text-header hover:bg-primary/20"
                  onClick={() => {
                    onSearch();
                    setIsMobileMenuOpen(false);
                  }}
                >
                  <Search className="h-4 w-4 mr-2" />
                  搜索
                </Button>
                <Button
                  variant={activeSection === 'export' ? 'default' : 'ghost'}
                  className="w-full justify-start text-header hover:bg-primary/20"
                  onClick={() => {
                    onExport();
                    setIsMobileMenuOpen(false);
                  }}
                >
                  <Download className="h-4 w-4 mr-2" />
                  导出
                </Button>
                <Button
                  onClick={() => {
                    onAddNew();
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  添加芯片
                </Button>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </header>
  );
}