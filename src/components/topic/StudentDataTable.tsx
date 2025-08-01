import React, { useState, useMemo } from 'react';
import { Search, Download, ArrowUpDown, ArrowUp, ArrowDown, Filter, Calendar, Clock } from 'lucide-react';
import { Button } from '../ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Student } from '../../types';
import { formatPercentage, getPerformanceColor, exportToCSV } from '../../lib/utils';

interface StudentDataTableProps {
  students: Student[];
  loading: boolean;
  topicName: string;
}

type SortField = 'name' | 'email' | 'score' | 'year' | 'college' | 'completion_date' | 'time_taken';
type SortDirection = 'asc' | 'desc';

export const StudentDataTable: React.FC<StudentDataTableProps> = ({
  students,
  loading,
  topicName
}) => {
  console.log('StudentDataTable - students:', students, 'loading:', loading);

  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<SortField>('score');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [collegeFilter, setCollegeFilter] = useState<string>('all');
  const [performanceFilter, setPerformanceFilter] = useState<string>('all');

  // Get unique values for filters
  const uniqueYears = useMemo(() => 
    [...new Set((students || []).map(s => s.year))].sort(), [students]
  );
  
  const uniqueColleges = useMemo(() => 
    [...new Set((students || []).map(s => s.college))].sort(), [students]
  );

  // Filter and sort students
  const filteredAndSortedStudents = useMemo(() => {
    if (!students || !Array.isArray(students)) return [];
    
    let filtered = students.filter(student => {
      const matchesSearch = 
        student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.email.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesYear = yearFilter === 'all' || student.year.toString() === yearFilter;
      const matchesCollege = collegeFilter === 'all' || student.college === collegeFilter;
      
      let matchesPerformance = true;
      if (performanceFilter !== 'all') {
        if (performanceFilter === 'excellent' && student.score < 85) matchesPerformance = false;
        if (performanceFilter === 'good' && (student.score < 70 || student.score >= 85)) matchesPerformance = false;
        if (performanceFilter === 'needs_support' && (student.score < 50 || student.score >= 70)) matchesPerformance = false;
        if (performanceFilter === 'requires_attention' && student.score >= 50) matchesPerformance = false;
      }
      
      return matchesSearch && matchesYear && matchesCollege && matchesPerformance;
    });

    // Sort
    filtered.sort((a, b) => {
      let aValue: any = a[sortField];
      let bValue: any = b[sortField];
      
      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }
      
      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [students, searchTerm, sortField, sortDirection, yearFilter, collegeFilter, performanceFilter]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const handleExport = () => {
    const exportData = filteredAndSortedStudents.map(student => ({
      name: student.name,
      email: student.email,
      score: student.score,
      year: student.year,
      college: student.college,
      completion_date: student.completion_date || 'N/A',
      time_taken_minutes: student.time_taken ? Math.round(student.time_taken / 60) : 'N/A'
    }));
    
    exportToCSV(exportData, `${topicName}_student_data_${Date.now()}`);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setYearFilter('all');
    setCollegeFilter('all');
    setPerformanceFilter('all');
  };

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) return <ArrowUpDown className="h-4 w-4" />;
    return sortDirection === 'asc' ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />;
  };

  if (loading) {
    return (
      <Card className="bg-gallery-card">
        <CardHeader>
          <CardTitle className="flex items-center space-x-3">
            <div className="h-6 w-6 bg-white/10 rounded animate-pulse" />
            <div className="h-6 bg-white/10 rounded w-48 animate-pulse" />
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="h-12 bg-white/5 rounded animate-pulse" />
            <div className="h-64 bg-white/5 rounded animate-pulse" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!students || !Array.isArray(students) || students.length === 0) {
    return (
      <Card className="bg-gallery-card">
        <CardHeader>
          <CardTitle className="flex items-center space-x-3">
            <span>Student Performance Data</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-16">
            <Filter className="h-12 w-12 text-gallery-muted mx-auto mb-4" />
            <p className="text-gallery-secondary text-lg mb-2">No student data available</p>
            <p className="text-gallery-muted text-sm">Students may not have completed this topic yet or data is still being processed.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gallery-card">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center space-x-3">
              <span>Student Performance Data</span>
            </CardTitle>
            <p className="text-gallery-muted mt-1">
              {filteredAndSortedStudents.length} of {students?.length || 0} students
            </p>
          </div>
          <Button onClick={handleExport} variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Filters */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gallery-primary">Filters & Search</h3>
            <Button onClick={clearFilters} variant="ghost" size="sm">
              Clear All
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {/* Search */}
            <div className="relative lg:col-span-2">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gallery-muted" />
              <input
                type="text"
                placeholder="Search by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-white border border-slate-300 rounded-xl text-slate-900 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>

            {/* Year Filter */}
            <select
              value={yearFilter}
              onChange={(e) => setYearFilter(e.target.value)}
              className="px-4 py-3 bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            >
              <option value="all">All Years</option>
              {uniqueYears.map(year => (
                <option key={year} value={year.toString()}>Year {year}</option>
              ))}
            </select>

            {/* College Filter */}
            <select
              value={collegeFilter}
              onChange={(e) => setCollegeFilter(e.target.value)}
              className="px-4 py-3 bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            >
              <option value="all">All Departments</option>
              {uniqueColleges.map(college => (
                <option key={college} value={college}>{college}</option>
              ))}
            </select>

            {/* Performance Filter */}
            <select
              value={performanceFilter}
              onChange={(e) => setPerformanceFilter(e.target.value)}
              className="px-4 py-3 bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            >
              <option value="all">All Performance</option>
              <option value="excellent">Excellent (≥85%)</option>
              <option value="good">Good (70-84%)</option>
              <option value="needs_support">Needs Support (50-69%)</option>
              <option value="requires_attention">Requires Attention (&lt;50%)</option>
            </select>

            {/* Quick Sort Options */}
            <div className="flex space-x-2">
              <Button
                onClick={() => handleSort('score')}
                variant={sortField === 'score' ? 'primary' : 'outline'}
                size="sm"
                className="flex-1"
              >
                Sort by Score
                {sortField === 'score' && (
                  sortDirection === 'desc' ? <ArrowDown className="h-3 w-3 ml-1" /> : <ArrowUp className="h-3 w-3 ml-1" />
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full border-separate border-spacing-0">
            <thead className="bg-slate-100 sticky top-0 z-10">
              <tr>
                <th 
                  className="px-6 py-4 text-left text-sm font-semibold text-slate-700 cursor-pointer hover:bg-slate-200 transition-colors rounded-tl-xl border-b border-slate-200"
                  onClick={() => handleSort('name')}
                >
                  <div className="flex items-center space-x-2">
                    <span>Student Name</span>
                    {getSortIcon('name')}
                  </div>
                </th>
                <th 
                  className="px-6 py-4 text-left text-sm font-semibold text-slate-700 cursor-pointer hover:bg-slate-200 transition-colors border-b border-slate-200"
                  onClick={() => handleSort('email')}
                >
                  <div className="flex items-center space-x-2">
                    <span>Email</span>
                    {getSortIcon('email')}
                  </div>
                </th>
                <th 
                  className="px-6 py-4 text-left text-sm font-semibold text-slate-700 cursor-pointer hover:bg-slate-200 transition-colors border-b border-slate-200"
                  onClick={() => handleSort('score')}
                >
                  <div className="flex items-center space-x-2">
                    <span>Score</span>
                    {getSortIcon('score')}
                  </div>
                </th>
                <th 
                  className="px-6 py-4 text-left text-sm font-semibold text-slate-700 cursor-pointer hover:bg-slate-200 transition-colors border-b border-slate-200"
                  onClick={() => handleSort('year')}
                >
                  <div className="flex items-center space-x-2">
                    <span>Year</span>
                    {getSortIcon('year')}
                  </div>
                </th>
                <th 
                  className="px-6 py-4 text-left text-sm font-semibold text-slate-700 cursor-pointer hover:bg-slate-200 transition-colors border-b border-slate-200"
                  onClick={() => handleSort('college')}
                >
                  <div className="flex items-center space-x-2">
                    <span>Department</span>
                    {getSortIcon('college')}
                  </div>
                </th>
                <th 
                  className="px-6 py-4 text-left text-sm font-semibold text-slate-700 cursor-pointer hover:bg-slate-200 transition-colors border-b border-slate-200"
                  onClick={() => handleSort('completion_date')}
                >
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4" />
                    <span>Completed</span>
                    {getSortIcon('completion_date')}
                  </div>
                </th>
                <th 
                  className="px-6 py-4 text-left text-sm font-semibold text-slate-700 cursor-pointer hover:bg-slate-200 transition-colors rounded-tr-xl border-b border-slate-200"
                  onClick={() => handleSort('time_taken')}
                >
                  <div className="flex items-center space-x-2">
                    <Clock className="h-4 w-4" />
                    <span>Duration</span>
                    {getSortIcon('time_taken')}
                  </div>
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredAndSortedStudents.map((student) => (
                <tr key={student.user_id} className="hover:bg-slate-50 transition-colors border-b border-slate-100">
                  <td className="px-6 py-4 first:rounded-l-lg last:rounded-r-lg">
                    <div className="font-medium text-gallery-primary">{student.name}</div>
                    <div className="text-sm text-slate-500">{student.username}</div>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600 first:rounded-l-lg last:rounded-r-lg">
                    {student.email}
                  </td>
                  <td className="px-6 py-4 first:rounded-l-lg last:rounded-r-lg">
                    <span className={`text-lg font-bold ${getPerformanceColor(student.score)} bg-slate-100 px-3 py-1 rounded-full`}>
                      {formatPercentage(student.score)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600 first:rounded-l-lg last:rounded-r-lg">
                    Year {student.year}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600 first:rounded-l-lg last:rounded-r-lg">
                    {student.college}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600 first:rounded-l-lg last:rounded-r-lg">
                    {student.completion_date 
                      ? new Date(student.completion_date).toLocaleDateString()
                      : 'Not completed'
                    }
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-600 first:rounded-l-lg last:rounded-r-lg">
                    {student.time_taken 
                      ? `${Math.round(student.time_taken / 60)} min`
                      : 'N/A'
                    }
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredAndSortedStudents.length === 0 && (
            <div className="text-center py-16">
              <Filter className="h-12 w-12 text-slate-400 mx-auto mb-4" />
              <p className="text-slate-600 text-lg mb-2">No students match your current filters</p>
              <p className="text-slate-500 text-sm">Try adjusting your search criteria or clearing filters</p>
              <Button onClick={clearFilters} variant="outline" size="sm" className="mt-4">
                Clear All Filters
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};