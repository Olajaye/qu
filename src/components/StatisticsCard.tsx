'use client';

import { Card, CardContent } from '@/components/ui/card';
import { TrendingUp } from 'lucide-react';
import { LucideIcon } from 'lucide-react'; 


interface StatisticsCardProps {
  title: string; 
  value: string | number; 
  icon?: LucideIcon; 
  trend?: string; 
  valueClassName?: string; 
}


export default function StatisticsCard({
  title,
  value,
  icon: Icon,
  trend,
  valueClassName,
}: StatisticsCardProps) {
  return (
    <Card className="bg-gray-800 border-gray-700">
      <CardContent className="p-4">
        {/* Icon + text row */}
        <div className="flex items-center space-x-4">
          {/* Left side: Icon in gray box */}
          <div className="p-3 bg-gray-700 rounded-xl">
            {Icon && <Icon className="w-6 h-6 text-purple-400" />}
          </div>

          {/* Right side: Title and value */}
          <div>
            <p className="text-sm text-gray-400">{title}</p>
            <p className={`text-2xl font-bold ${valueClassName || 'text-white'}`}>
              {value}
            </p>
          </div>
        </div>

        {/* Trend info under stat (optional) */}
        {trend && (
          <div className="flex items-center text-xs text-gray-500 mt-2">
            <TrendingUp className="w-3 h-3 mr-1 text-green-500" />
            <span>{trend}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
