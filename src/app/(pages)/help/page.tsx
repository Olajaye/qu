// components/HelpCenterPage.tsx
'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { createPageUrl } from '@/utils';
import { HelpCategory, HelpArticle } from '@/types';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  HelpCircle,
  MessageSquare,
  BookOpen,
  Folder,
  ChevronRight,
  Search,
  Headphones,
  GraduationCap,
  Receipt,
  Store,
  ShieldCheck,
  CreditCard
} from 'lucide-react';

// Mock API functions to replace actual API calls
const mockHelpCategoryAPI = {
  list: async (): Promise<HelpCategory[]> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));
    return [
      { id: '1', name: 'Getting Started', icon: 'GraduationCap' },
      { id: '2', name: 'Account & Settings', icon: 'ShieldCheck' },
      { id: '3', name: 'Billing & Payments', icon: 'CreditCard' },
      { id: '4', name: 'Buying Services', icon: 'Store' },
      { id: '5', name: 'Selling Services', icon: 'Receipt' },
      { id: '6', name: 'Troubleshooting', icon: 'HelpCircle' }
    ];
  }
};

const mockHelpArticleAPI = {
  list: async (): Promise<HelpArticle[]> => {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    return [
      { 
        id: '1', 
        title: 'How to create your first order', 
        content: 'Step by step guide to creating your first order on Quewd...', 
        category_id: '1', 
        category_name: 'Getting Started', 
        view_count: 1250, 
        is_popular: true, 
        is_faq: true,
        created_at: '2024-01-01',
        updated_at: '2024-01-15'
      },
      { 
        id: '2', 
        title: 'How to set up your payment method', 
        content: 'Learn how to add and verify your payment methods...', 
        category_id: '3', 
        category_name: 'Billing & Payments', 
        view_count: 980, 
        is_popular: true, 
        is_faq: false,
        created_at: '2024-01-05',
        updated_at: '2024-01-10'
      },
      { 
        id: '3', 
        title: 'How to contact support', 
        content: 'Different ways to get in touch with our support team...', 
        category_id: '6', 
        category_name: 'Troubleshooting', 
        view_count: 750, 
        is_popular: true, 
        is_faq: true,
        created_at: '2024-01-03',
        updated_at: '2024-01-03'
      },
      { 
        id: '4', 
        title: 'How to update your profile', 
        content: 'Guide to customizing your profile settings...', 
        category_id: '2', 
        category_name: 'Account & Settings', 
        view_count: 620, 
        is_popular: false, 
        is_faq: true,
        created_at: '2024-01-07',
        updated_at: '2024-01-12'
      },
      { 
        id: '5', 
        title: 'How to withdraw earnings', 
        content: 'Process for withdrawing your earnings from Quewd...', 
        category_id: '3', 
        category_name: 'Billing & Payments', 
        view_count: 540, 
        is_popular: true, 
        is_faq: false,
        created_at: '2024-01-08',
        updated_at: '2024-01-14'
      },
      { 
        id: '6', 
        title: 'How to create a service listing', 
        content: 'Step by step guide to creating a service listing...', 
        category_id: '5', 
        category_name: 'Selling Services', 
        view_count: 480, 
        is_popular: false, 
        is_faq: true,
        created_at: '2024-01-10',
        updated_at: '2024-01-10'
      }
    ];
  }
};

// Icon mapping object
const iconComponents = {
  HelpCircle, MessageSquare, BookOpen, Folder, ChevronRight, Search, Headphones, 
  GraduationCap, Receipt, Store, ShieldCheck, CreditCard
};

// Props interfaces
interface QuickActionCardProps {
  icon: keyof typeof iconComponents;
  title: string;
  description: string;
  href: string;
}

interface CategoryCardProps {
  icon: string;
  name: string;
article_count?: number; // Optional for future use
  id: string;
  category_count?: number; // Optional for future use
}

interface ArticleLinkProps {
  title: string;
  category: string;
  views: number;
  id: string;
}

interface FaqLinkProps {
  title: string;
  id: string;
}

// Quick Action Card Component
const QuickActionCard = ({ icon, title, description, href }: QuickActionCardProps) => {
  const Icon = iconComponents[icon] || iconComponents.HelpCircle;
  return (
    <Link href={href} className="block">
      <Card className="bg-gray-800 border-gray-700 hover:bg-gray-700 hover:border-indigo-500 transition-all">
        <CardContent className="p-6 flex items-center space-x-4">
          <div className="p-3 bg-indigo-600/20 text-indigo-400 rounded-lg">
            <Icon className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-semibold text-white">{title}</h3>
            <p className="text-sm text-gray-400">{description}</p>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
};

// Category Card Component
const CategoryCard = ({ icon, name, article_count, id }: CategoryCardProps) => {
  const Icon = iconComponents[icon as keyof typeof iconComponents] || iconComponents.Folder;
  return (
    <Link href={`/articles/category/${id}`} className="block">
      <Card className="bg-gray-800 border-gray-700 hover:bg-gray-700 hover:border-indigo-500 transition-all group">
        <CardContent className="p-6 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-gray-700 rounded-lg text-indigo-400">
              <Icon className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-semibold text-white">{name}</h3>
              <p className="text-sm text-gray-400">{article_count} articles</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-500 group-hover:text-white transition-colors" />
        </CardContent>
      </Card>
    </Link>
  );
};

// Article Link Component
const ArticleLink = ({ title, category, views, id }: ArticleLinkProps) => (
  <Link href={createPageUrl(`Article?id=${id}`)} className="block p-4 rounded-lg hover:bg-gray-800 transition-colors group">
    <div className="flex justify-between items-center">
      <div>
        <p className="font-medium text-white group-hover:text-indigo-400">{title}</p>
        <p className="text-sm text-gray-400 mt-1">
          {category} &middot; {views.toLocaleString()} views
        </p>
      </div>
      <ChevronRight className="w-5 h-5 text-gray-500 group-hover:text-white transition-colors" />
    </div>
  </Link>
);

// FAQ Link Component
const FaqLink = ({ title, id }: FaqLinkProps) => (
  <Link href={createPageUrl(`Article?id=${id}`)} className="block p-4 rounded-lg hover:bg-gray-800 transition-colors group">
    <div className="flex justify-between items-center">
      <p className="font-medium text-white group-hover:text-indigo-400">{title}</p>
      <ChevronRight className="w-5 h-5 text-gray-500 group-hover:text-white transition-colors" />
    </div>
  </Link>
);

// Main Help Center Page Component
export default function HelpCenterPage() {
  // State management
  const [categories, setCategories] = useState<HelpCategory[]>([]);
  const [articles, setArticles] = useState<HelpArticle[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  // Load data on component mount
  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        // Fetch categories and articles in parallel
        const [cats, arts] = await Promise.all([
          mockHelpCategoryAPI.list(),
          mockHelpArticleAPI.list()
        ]);
        
        // Add article counts to categories
        const categoriesWithCounts = cats.map(cat => ({
          ...cat,
          article_count: arts.filter(art => art.category_id === cat.id).length
        }));
        
        setCategories(categoriesWithCounts);
        setArticles(arts);
      } catch (error) {
        console.error("Failed to load help center data:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  // Filter popular and FAQ articles
  const popularArticles = articles.filter(a => a.is_popular).sort((a,b) => b.view_count - a.view_count);
  const faqArticles = articles.filter(a => a.is_faq);

  // Filter articles based on search term
  const filteredArticles = articles.filter(article => 
    article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    article.content.toLowerCase().includes(searchTerm.toLowerCase())
  );
  
  // Loading state
  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-5xl">
        <Skeleton className="h-10 w-1/3 mx-auto mb-4" />
        <Skeleton className="h-6 w-1/2 mx-auto mb-10" />
        <Skeleton className="h-12 w-full max-w-2xl mx-auto mb-12" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    );
  }

  // Main render
  return (
    <div className="bg-gray-900 text-gray-200">
      <div className="container mx-auto px-4 py-12 max-w-5xl">

        {/* Header Section */}
        <div className="text-center mb-12">
          <div className="inline-block p-4 bg-indigo-600/20 rounded-full mb-4">
            <HelpCircle className="w-10 h-10 text-indigo-400" />
          </div>
          <h1 className="text-4xl font-bold text-white">Help Center</h1>
          <p className="mt-2 text-lg text-gray-400">Find answers to your questions and get the help you need.</p>
        </div>

        {/* Search Bar */}
        <div className="max-w-2xl mx-auto mb-12 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <Input 
            placeholder="Search for help..." 
            className="w-full bg-gray-800 border-gray-700 rounded-full pl-12 pr-4 py-3 h-12 text-md"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        {/* Search Results or Main Content */}
        {searchTerm ? (
           <div>
             <h2 className="text-2xl font-bold text-white mb-6">Search Results</h2>
             {filteredArticles.length > 0 ? (
               <div className="space-y-2">
                 {filteredArticles.map(article => (
                   <ArticleLink
                     key={article.id}
                     id={article.id}
                     title={article.title}
                     category={article.category_name}
                     views={article.view_count}
                   />
                 ))}
               </div>
             ) : (
               <p className="text-gray-400">No articles found for "{searchTerm}".</p>
             )}
           </div>
        ) : (
          <>
            {/* Quick Actions Section */}
            <div className="mb-16">
              <h2 className="text-lg font-semibold text-white mb-4 text-center">Quick Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
                <QuickActionCard 
                  icon="MessageSquare" 
                  title="Contact Support" 
                  description="Get help from our support team" 
                  href="/contact-support" 
                />
                <QuickActionCard 
                  icon="BookOpen" 
                  title="User Guide" 
                  description="Complete guide to using Quewd" 
                  href="/user-guide" 
                />
              </div>
            </div>

            {/* Browse by Category Section */}
            <div className="mb-16">
              <h2 className="text-2xl font-bold text-white mb-6">Browse by Category</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {categories.map(cat => (
                  <CategoryCard key={cat.id} {...cat} />
                ))}
              </div>
            </div>

            {/* Popular & FAQ Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-12 gap-y-10">
              <div>
                <h2 className="text-2xl font-bold text-white mb-6">Popular Articles</h2>
                <div className="space-y-2">
                  {popularArticles.map(article => (
                    <ArticleLink 
                      key={article.id} 
                      id={article.id} 
                      title={article.title} 
                      category={article.category_name} 
                      views={article.view_count} 
                    />
                  ))}
                </div>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white mb-6">Frequently Asked Questions</h2>
                <div className="space-y-2">
                  {faqArticles.map(article => (
                     <FaqLink key={article.id} id={article.id} title={article.title} />
                  ))}
                </div>
              </div>
            </div>

            {/* Support Section */}
            <div className="mt-20 text-center bg-gray-800 p-10 rounded-xl">
               <div className="inline-block p-4 bg-indigo-600/20 rounded-full mb-4">
                 <Headphones className="w-10 h-10 text-indigo-400" />
               </div>
              <h2 className="text-2xl font-bold text-white">Still Need Help?</h2>
              <p className="text-gray-400 mt-2 mb-6 max-w-lg mx-auto">Can't find what you're looking for? Our support team is here to help you get the answers you need.</p>
              <Button size="lg" className="bg-indigo-600 hover:bg-indigo-700">Contact Support Team</Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}