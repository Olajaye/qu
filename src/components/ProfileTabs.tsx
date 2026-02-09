'use client'; // Mark as client component

import React from 'react';
import { TabItem, ProfileTabsProps } from '@/types';

export default function ProfileTabs({ 
  tabs, 
  activeTab, 
  setActiveTab 
}: ProfileTabsProps) {
  return (
    // Container with bottom border
    <div className="border-b border-gray-700">
      {/* Tabs navigation */}
      <div className="flex justify-around items-center">
        {tabs.map((tab) => {
          // Determine if current tab is active
          const isActive = activeTab === tab.id;
          
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 flex flex-col justify-center items-center space-y-1 py-2 border-b-2 transition-colors ${
                isActive
                  ? 'border-purple-500 text-white' // Active tab styles
                  : 'border-transparent text-gray-400 hover:text-gray-300' // Inactive tab styles
              }`}
              type="button" // Explicit button type for accessibility
              aria-selected={isActive} // Accessibility attribute
              role="tab" // Accessibility role
            >
              {/* Tab icon */}
              <tab.icon className="w-5 h-5" />
              
              {/* Tab label */}
              <span className="text-xs sm:text-sm">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}