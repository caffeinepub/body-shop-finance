import { Link, useRouterState } from '@tanstack/react-router';
import { Wrench, LayoutDashboard, Receipt, FileText, Users } from 'lucide-react';
import { ReactNode } from 'react';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="border-b border-border bg-card shadow-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
              <img 
                src="/assets/generated/tools-icon.dim_128x128.png" 
                alt="Body Shop Finance" 
                className="w-10 h-10"
              />
              <div>
                <h1 className="text-2xl font-bold text-foreground">Body Shop Finance</h1>
                <p className="text-sm text-muted-foreground">Track your shop's finances</p>
              </div>
            </Link>
            <nav className="flex gap-2">
              <Link
                to="/"
                className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${
                  currentPath === '/'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-foreground hover:bg-secondary'
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                <span className="font-medium">Dashboard</span>
              </Link>
              <Link
                to="/reports"
                className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${
                  currentPath === '/reports'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-foreground hover:bg-secondary'
                }`}
              >
                <FileText className="w-4 h-4" />
                <span className="font-medium">Reports</span>
              </Link>
              <Link
                to="/transactions"
                className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${
                  currentPath === '/transactions'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-foreground hover:bg-secondary'
                }`}
              >
                <Receipt className="w-4 h-4" />
                <span className="font-medium">Transactions</span>
              </Link>
              <Link
                to="/invoices"
                className={`flex items-center gap-2 px-4 py-2 rounded-md transition-colors ${
                  currentPath === '/invoices'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-foreground hover:bg-secondary'
                }`}
              >
                <Users className="w-4 h-4" />
                <span className="font-medium">Invoices</span>
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        {children}
      </main>

      <footer className="border-t border-border bg-card mt-auto">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Wrench className="w-4 h-4" />
              <span>© {new Date().getFullYear()} Body Shop Finance</span>
            </div>
            <div className="text-sm text-muted-foreground">
              Built with ❤️ using{' '}
              <a
                href={`https://caffeine.ai/?utm_source=Caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(
                  typeof window !== 'undefined' ? window.location.hostname : 'body-shop-finance'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline font-medium"
              >
                caffeine.ai
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
