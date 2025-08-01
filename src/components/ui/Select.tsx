import React from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../lib/utils';

interface SelectProps {
  value: string;
  onValueChange: (value: string) => void;
  children: React.ReactNode;
  className?: string;
}

interface SelectContentProps {
  children: React.ReactNode;
}

interface SelectItemProps {
  value: string;
  children: React.ReactNode;
  onSelect: (value: string) => void;
}

export const Select: React.FC<SelectProps> = ({ value, onValueChange, children, className }) => {
  const [isOpen, setIsOpen] = React.useState(false);
  const [displayValue, setDisplayValue] = React.useState(value);

  const handleSelect = (selectedValue: string) => {
    onValueChange(selectedValue);
    setDisplayValue(selectedValue);
    setIsOpen(false);
  };

  return (
    <div className={cn('relative', className)}>
      <button
        type="button"
        className="flex h-12 w-full items-center justify-between rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-500 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span>{displayValue}</span>
        <ChevronDown className="h-4 w-4 text-slate-500" />
      </button>
      
      {isOpen && (
        <div className="absolute top-full left-0 right-0 z-50 mt-2 max-h-60 overflow-auto rounded-xl border border-slate-200 bg-white shadow-2xl backdrop-blur-sm">
          {React.Children.map(children, (child) => {
            if (React.isValidElement(child) && child.type === SelectContent) {
              return React.cloneElement(child, { onSelect: handleSelect });
            }
            return child;
          })}
        </div>
      )}
    </div>
  );
};

export const SelectContent: React.FC<SelectContentProps & { onSelect?: (value: string) => void }> = ({ children, onSelect }) => {
  return (
    <div className="p-2">
      {React.Children.map(children, (child) => {
        if (React.isValidElement(child) && child.type === SelectItem) {
          return React.cloneElement(child, { onSelect });
        }
        return child;
      })}
    </div>
  );
};

export const SelectItem: React.FC<SelectItemProps> = ({ value, children, onSelect }) => {
  return (
    <button
      type="button"
      className="flex w-full cursor-pointer select-none items-center rounded-lg px-3 py-2.5 text-sm text-slate-900 hover:bg-slate-100 focus:bg-slate-100 focus:outline-none transition-colors duration-150"
      onClick={() => onSelect?.(value)}
    >
      {children}
    </button>
  );
};