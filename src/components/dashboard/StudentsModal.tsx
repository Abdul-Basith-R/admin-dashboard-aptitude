import React, { useEffect, useState } from 'react';
import { X, Download, Search } from 'lucide-react';
import { Button } from '../ui/Button';
import { Student, StudentsResponse } from '../../types';
import { api } from '../../lib/api';
import { exportToCSV, formatPercentage, getPerformanceColor } from '../../lib/utils';

interface StudentsModalProps {
  isOpen: boolean;
  onClose: () => void;
  segment: string;
  year?: number;
  college?: string;
  topicSlug?: string;
}

const SEGMENT_LABELS = {
  great: 'Great Performance (≥85%)',
  good: 'Good Performance (70-84%)',
  needs_improvement: 'Needs Improvement (50-69%)',
  weak: 'Weak Performance (<50%)'
};

export const StudentsModal: React.FC<StudentsModalProps> = ({
  isOpen,
  onClose,
  segment,
  year,
  college,
  topicSlug
}) => {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (isOpen && segment) {
      loadStudents();
    }
  }, [isOpen, segment, year, college, topicSlug]);

  const loadStudents = async () => {
    setLoading(true);
    try {
      const response: StudentsResponse = await api.getStudentsBySegment(
        segment,
        year,
        college,
        topicSlug
      );
      setStudents(response.students);
    } catch (error) {
      console.error('Failed to load students:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredStudents = students.filter(student =>
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleExport = () => {
    exportToCSV(filteredStudents, `students_${segment}_${Date.now()}`);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg border border-slate-200 w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl">
        <div className="flex items-center justify-between p-6 border-b border-slate-200">
          <div>
            <h2 className="text-xl font-semibold text-slate-800">
              {SEGMENT_LABELS[segment as keyof typeof SEGMENT_LABELS]}
            </h2>
            <p className="text-slate-600 text-sm mt-1">
              {students.length} students found
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="p-6 border-b border-slate-200">
          <div className="flex items-center justify-between space-x-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search students..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <Button onClick={handleExport} variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </Button>
          </div>
        </div>

        <div className="flex-1 overflow-auto">
          {loading ? (
            <div className="flex items-center justify-center h-48">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-100 sticky top-0">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                      Student
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                      Score
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                      Year
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                      College
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredStudents.map((student) => (
                    <tr key={student.user_id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <div>
                          <div className="text-sm font-medium text-slate-800">{student.name}</div>
                          <div className="text-sm text-slate-500">{student.email}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`text-sm font-medium ${getPerformanceColor(student.score)}`}>
                          {formatPercentage(student.score)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {student.year} Year
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {student.college}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredStudents.length === 0 && !loading && (
                <div className="text-center py-12">
                  <p className="text-slate-500">
                    {searchTerm ? 'No students match your search.' : 'No students found.'}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};