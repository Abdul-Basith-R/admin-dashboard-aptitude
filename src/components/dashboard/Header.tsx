import React from 'react';
import { BookOpen, LogOut, User } from 'lucide-react';
import { Button } from '../ui/Button';
import { useAuth } from '../../hooks/useAuth';

export const Header: React.FC = () => {
  const { user, logout } = useAuth();

  return (
    <header className="bg-white border-b border-slate-200 px-8 py-6 shadow-sm">
      <div className="flex items-center justify-between">
          <div className="flex justify-center">
            <img 
              src="https://ik.imagekit.io/bfoccplfb/resume_product/LT%20logo%20transparent.svg?updatedAt=1742537266598" 
              alt="Learntube.ai Logo"
              className="h-16 w-auto"
            />
            <div>
              <h1 className="text-2xl font-bold text-gallery-primary">Learntube.ai</h1>
              <p className="text-sm text-gallery-muted">Analytics Dashboard</p>
            </div>
          </div>

        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-3 text-gallery-secondary">
            <User className="h-4 w-4 text-slate-600" />
            <span className="text-sm font-medium">Welcome, {user?.username}</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={logout}
            className="text-gallery-muted hover:text-gallery-primary"
          >
            <LogOut className="h-4 w-4 mr-2 text-slate-500" />
            Logout
          </Button>
        </div>
      </div>
    </header>
  );
};