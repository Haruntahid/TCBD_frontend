import { useAuthStore } from '@/store/authStore';
import { Button } from '../ui/button';
import { LogOut, Palette, Shield } from 'lucide-react';
import { useThemeStore, type ThemeName } from '@/store/themeStore';

const THEMES: { value: ThemeName; label: string }[] = [
  { value: 'dark', label: 'Dark' },
  { value: 'light', label: 'Light' },
  { value: 'ocean', label: 'Ocean' },
  { value: 'forest', label: 'Forest' },
  { value: 'sunset', label: 'Sunset' },
  { value: 'violet', label: 'Violet' },
];

export const Topbar = () => {
  const { user, switchRole, logout } = useAuthStore();
  const { theme, setTheme } = useThemeStore();

  return (
    <header className="h-16 border-b border-border bg-card flex items-center justify-between px-6 shrink-0">
      <div className="font-medium text-sm text-muted-foreground">
        Command Center
      </div>

      <div className="flex items-center gap-4">
        {/* Demo Role Switcher */}
        <div className="flex items-center gap-2 text-sm border border-border rounded-md p-1 bg-secondary/50">
          <span className="text-muted-foreground pl-2 pr-1 hidden sm:inline-block"><Shield size={14}/></span>
          <span className="text-muted-foreground mr-2 text-xs">Simulate:</span>
          <Button 
            variant={user?.role === 'Admin' ? 'default' : 'ghost'} 
            size="sm" 
            className="h-7 text-xs"
            onClick={() => switchRole('Admin')}
          >
            Admin
          </Button>
          <Button 
            variant={user?.role === 'Sales' ? 'default' : 'ghost'} 
            size="sm" 
            className="h-7 text-xs"
            onClick={() => switchRole('Sales')}
          >
            Sales
          </Button>
          <Button
            variant={user?.role === 'Viewer' ? 'default' : 'ghost'}
            size="sm"
            className="h-7 text-xs"
            onClick={() => switchRole('Viewer')}
          >
            Viewer
          </Button>
        </div>

        <div className="flex items-center gap-2 border border-border rounded-md px-2 py-1 bg-secondary/50">
          <Palette size={14} className="text-muted-foreground" />
          <select
            aria-label="Theme selector"
            value={theme}
            onChange={(event) => setTheme(event.target.value as ThemeName)}
            className="bg-transparent text-xs outline-none"
          >
            {THEMES.map((themeOption) => (
              <option key={themeOption.value} value={themeOption.value}>
                {themeOption.label}
              </option>
            ))}
          </select>
        </div>

        <Button variant="outline" size="sm" className="gap-2" onClick={logout}>
          <LogOut size={14} />
          Logout
        </Button>
      </div>
    </header>
  );
};
