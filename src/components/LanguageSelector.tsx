import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';

export const LanguageSelector: React.FC = () => {
  const { language, setLanguage, isLoading } = useLanguage();

  const languages = [
    { code: 'ru', name: 'Русский', flag: '🇷🇺' },
    { code: 'tk', name: 'Türkmençe', flag: '🇹🇲' }
  ] as const;

  const current = languages.find(l => l.code === language) || languages[0];

  return (
    <div className="flex items-center">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="flex items-center space-x-2 px-2 py-1 text-xs">
            <span className="text-sm">{current.flag}</span>
            <span className="hidden lg:inline">{current.name}</span>
            {isLoading && (
              <div className="ml-1 w-2 h-2 border border-foreground border-t-transparent rounded-full animate-spin"></div>
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-40">
          <DropdownMenuLabel className="hidden lg:block">Select language</DropdownMenuLabel>
          <DropdownMenuSeparator className="hidden lg:block" />
          {languages.map((lang) => (
            <DropdownMenuItem
              key={lang.code}
              onClick={() => setLanguage(lang.code as any)}
              className={language === lang.code ? 'bg-accent text-white' : ''}
            >
              <span className="mr-2 text-sm">{lang.flag}</span>
              <span>{lang.name}</span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};
