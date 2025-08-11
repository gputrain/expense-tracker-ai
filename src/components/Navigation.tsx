'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';

interface NavigationProps {
  activeView: 'dashboard' | 'expenses' | 'add';
  onViewChange: (view: 'dashboard' | 'expenses' | 'add') => void;
}

export function Navigation({ activeView, onViewChange }: NavigationProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'dashboard' as const, label: 'Dashboard', icon: '📊' },
    { id: 'expenses' as const, label: 'Expenses', icon: '📋' },
    { id: 'add' as const, label: 'Add Expense', icon: '➕' },
  ];

  return (
    <>
      <nav className="bg-white border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <h1 className="text-xl font-bold text-primary">
                  💰 Expense Tracker
                </h1>
              </div>
            </div>

            <div className="hidden md:flex items-center space-x-4">
              {navItems.map((item) => (
                <Button
                  key={item.id}
                  variant={activeView === item.id ? 'primary' : 'ghost'}
                  onClick={() => onViewChange(item.id)}
                  className="flex items-center gap-2"
                >
                  <span>{item.icon}</span>
                  {item.label}
                </Button>
              ))}
            </div>

            <div className="md:hidden flex items-center">
              <Button
                variant="ghost"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="p-2"
              >
                <span className="sr-only">Open main menu</span>
                {isMobileMenuOpen ? '✕' : '☰'}
              </Button>
            </div>
          </div>
        </div>

        {isMobileMenuOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 border-t border-border">
              {navItems.map((item) => (
                <Button
                  key={item.id}
                  variant={activeView === item.id ? 'primary' : 'ghost'}
                  onClick={() => {
                    onViewChange(item.id);
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full justify-start flex items-center gap-2"
                >
                  <span>{item.icon}</span>
                  {item.label}
                </Button>
              ))}
            </div>
          </div>
        )}
      </nav>
    </>
  );
}