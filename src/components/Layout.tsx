import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

const Layout: React.FC = () => {
  return (
    <div className="flex h-screen w-full bg-background text-foreground overflow-hidden font-sans selection:bg-accent selection:text-accent-foreground">
      <Sidebar />
      <main className="flex-1 flex flex-col relative bg-card shadow-[-10px_0_30px_rgba(0,0,0,0.5)] z-10 rounded-l-3xl border-l border-border/50 my-2 mr-2 overflow-hidden">
        {/* Subtle gradient background for main content area */}
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/5 pointer-events-none" />
        <div className="relative z-10 flex flex-col h-full overflow-hidden">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
