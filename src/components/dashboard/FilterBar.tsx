import React, { useEffect, useState } from 'react';
import { Select, SelectContent, SelectItem } from '../ui/Select';
import { api } from '../../lib/api';
import { FilterOptions } from '../../types';

interface FilterBarProps {
  selectedYear: number | undefined;
  selectedCollege: string;
  onYearChange: (year: number | undefined) => void;
  onCollegeChange: (college: string) => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({
  selectedYear,
  selectedCollege,
  onYearChange,
  onCollegeChange
}) => {
  const [filterOptions, setFilterOptions] = useState<FilterOptions>({ years: [], colleges: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadFilterOptions = async () => {
      try {
        const options = await api.getFilterOptions();
        setFilterOptions(options);
        
        // Set default year to 4 if available
        if (options.years.length > 0 && selectedYear === undefined) {
          const defaultYear = options.years.includes(4) ? 4 : options.years.includes(3) ? 3 : options.years[0];
          onYearChange(defaultYear);
        }
        
        // Set default college to first available if not set
        if (options.colleges.length > 0 && !selectedCollege) {
          onCollegeChange(options.colleges[0]);
        }
      } catch (error) {
        console.error('Failed to load filter options:', error);
      } finally {
        setLoading(false);
      }
    };

    loadFilterOptions();
  }, [selectedYear, selectedCollege, onYearChange, onCollegeChange]);

  if (loading) {
    return (
      <div className="bg-gallery-card border-b border-white/10 px-8 py-6">
        <div className="flex space-x-6">
          <div className="w-56 h-12 bg-white/5 rounded-xl animate-pulse" />
          <div className="w-56 h-12 bg-white/5 rounded-xl animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border-b border-slate-200 px-8 py-6 shadow-sm">
      <div className="flex items-center space-x-8">
        <div className="flex items-center space-x-3">
          <label className="text-lg font-medium text-slate-700">Filter Analytics:</label>
        </div>
        
        <div className="flex space-x-6">
          <div className="flex flex-col space-y-1">
            <label className="text-sm text-slate-600 uppercase tracking-wider font-medium">Academic Year</label>
            <Select
              value={selectedYear?.toString() || '4'}
              onValueChange={(value) => onYearChange(parseInt(value))}
              className="w-56"
            >
              <SelectContent>
                {filterOptions.years.filter(year => year === 3 || year === 4).map(year => (
                  <SelectItem key={year} value={year.toString()}>
                    Year {year}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col space-y-1">
            <label className="text-sm text-slate-600 uppercase tracking-wider font-medium">Department</label>
            <Select
              value={selectedCollege}
              onValueChange={onCollegeChange}
              className="w-56"
            >
              <SelectContent>
                {filterOptions.colleges.map(college => (
                  <SelectItem key={college} value={college}>
                    {college}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    </div>
  );
};