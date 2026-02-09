'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Clapperboard, Play, Package, UserCircle, Plus } from 'lucide-react';

// Define TypeScript interfaces
interface NavItemProps {
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  active: boolean;
}

interface MobileNavBarProps {
  onPlusClick: () => void;
}

// Dummy function to create page URLs (replace with your actual routing logic)
const createPageUrl = (pageName: string): string => {
  const routes: Record<string, string> = {
    'Marketplace': '/marketplace',
    'Quips': '/quips',
    'MobileOrders': '/mobile-orders',
    'MobileProfile': '/mobile-profile'
  };
  return routes[pageName] || '/';
};

// NavItem component with TypeScript
const NavItem = ({ to, icon: Icon, label, active }: NavItemProps) => (
  <Link href={to} className="flex flex-col items-center justify-center space-y-1 w-full h-full">
    <Icon className={`w-6 h-6 transition-colors ${active ? 'text-purple-400' : 'text-gray-400 group-hover:text-gray-200'}`} />
    <span className={`text-xs transition-colors ${active ? 'text-gray-100' : 'text-gray-400 group-hover:text-gray-200'}`}>{label}</span>

  </Link>
);

// Main MobileNavBar component
export default function MobileNavBar({ onPlusClick }: MobileNavBarProps) {
  const pathname = usePathname();

  const navItems = [
    { to: createPageUrl('Marketplace'), icon: Clapperboard, label: 'Home' },
    { to: createPageUrl('Quips'), icon: Play, label: 'Quips' },
    { to: 'PLUS_BUTTON', icon: Plus, label: '' },
    { to: createPageUrl('MobileOrders'), icon: Package, label: 'Orders' },
    { to: createPageUrl('MobileProfile'), icon: UserCircle, label: 'Profile' },
  ];
  
  return (
    <div className="mobile-tabbar fixed bottom-0 left-0 right-0 h-20 bg-gray-900 border-t border-gray-800 z-50">
      <div className="flex items-center justify-around h-full">
        {navItems.map((item, index) => (
          <div key={index} className="flex-1 group h-full">
            {item.to === 'PLUS_BUTTON' ? (
                <div className="flex items-center justify-center h-full">
                    <button 
                        onClick={onPlusClick} 
                        className="w-16 h-16 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-full flex items-center justify-center shadow-lg -translate-y-4"
                    >
                        <Plus className="w-8 h-8 text-white" />
                    </button>
                </div>
            ) : (
                <NavItem 
                    to={item.to}
                    icon={item.icon}
                    label={item.label}
                    active={pathname === item.to}
                />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}