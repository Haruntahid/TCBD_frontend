import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/authStore';
import { toast } from 'sonner';
import { getErrorMessage } from '@/lib/errors';

export const LoginPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const loginWithCredentials = useAuthStore((state) => state.loginWithCredentials);
  const navigate = useNavigate();

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!username.trim() || !password.trim()) {
      toast.error('Username and password are required');
      return;
    }

    try {
      setLoading(true);
      const user = await loginWithCredentials(username, password);
      const defaultRoute = user.role === 'Viewer' ? '/dashboard' : '/inventory';
      navigate(defaultRoute, { replace: true });
      toast.success(`Welcome, ${user.name}`);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Unable to login'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-muted/20">
      <form onSubmit={handleSubmit} className="w-full max-w-md bg-card border border-border rounded-lg p-6 space-y-5 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Inventory Login</h1>
          <p className="text-sm text-muted-foreground mt-1">Use one of the demo accounts to continue.</p>
        </div>

        <div className="space-y-2">
          <label htmlFor="username" className="text-sm font-medium">Username</label>
          <Input
            id="username"
            placeholder="admin / sales / viewer"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            autoComplete="username"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="password" className="text-sm font-medium">Password</label>
          <Input
            id="password"
            type="password"
            placeholder="Enter password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
          />
        </div>

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign in'}
        </Button>

        <div className="text-xs text-muted-foreground bg-secondary/40 border border-border rounded-md p-3 space-y-1">
          <p>Demo users:</p>
          <p>admin / admin123</p>
          <p>sales / sales123</p>
          <p>viewer / viewer123</p>
        </div>
      </form>
    </div>
  );
};
