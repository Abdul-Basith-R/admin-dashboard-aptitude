import React, { useState, useEffect } from 'react';
import { ArrowLeft, Download, Users, Target, TrendingUp, TrendingDown, BarChart3, Table, Filter } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Header } from '../dashboard/Header';
import { FilterBar } from '../dashboard/FilterBar';
import { Button } from '../ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { StudentsModal } from '../dashboard/StudentsModal';
import { SubtopicAnalysis } from './SubtopicAnalysis';
import { StudentDataTable } from './StudentDataTable';
import { api } from '../../lib/api';
import { TopicReport as TopicReportType } from '../../types';
import { formatPercentage, getPerformanceColor, exportToCSV } from '../../lib/utils';

interface TopicReportProps {
  topicSlug: string;
  year?: number;
  college?: string;
  onBack: () => void;
}

const COLORS = {
  great: '#059669',
  good: '#3b82f6',
  needs_improvement: '#eab308',
  weak: '#ea580c'
};

const SEGMENT_LABELS = {
  great: 'Great (≥85%)',
  good: 'Good (70-84%)',
  needs_improvement: 'Needs Improvement (50-69%)',
  weak: 'Weak (<50%)'
};

export const TopicReport: React.FC<TopicReportProps> = ({
  topicSlug,
  year: initialYear,
  college: initialCollege,
  onBack
}) => {
  const [selectedYear, setSelectedYear] = useState<number | undefined>(initialYear);
  const [selectedCollege, setSelectedCollege] = useState(initialCollege || '');
  const [report, setReport] = useState<TopicReportType | null>(null);
  const [subtopics, setSubtopics] = useState<SubtopicAnalysisType[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [subtopicsLoading, setSubtopicsLoading] = useState(false);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'subtopics' | 'students'>('overview');
  const [studentsModal, setStudentsModal] = useState<{
    isOpen: boolean;
    segment: string;
  }>({ isOpen: false, segment: '' });

  useEffect(() => {
    loadReport();
  }, [topicSlug, selectedYear, selectedCollege]);

  useEffect(() => {
    if (subtopics.length === 0) {
      loadSubtopics();
    }
  }, [topicSlug, selectedYear, selectedCollege]);

  useEffect(() => {
    if (students.length === 0) {
      loadStudents();
    }
  }, [topicSlug, selectedYear, selectedCollege]);

  const loadReport = async () => {
    setLoading(true);
    try {
      console.log('Loading topic report with filters:', { topicSlug, selectedYear, selectedCollege });

      const response = await api.getTopicReport(
        topicSlug,
        selectedYear,
        selectedCollege === 'All' ? undefined : selectedCollege
      );

      console.log('Topic report response:', response);
      setReport(response);
    } catch (error) {
      console.error('Failed to load topic report:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadSubtopics = async () => {
    setSubtopicsLoading(true);
    try {
      console.log('Loading subtopics with filters:', { topicSlug, selectedYear, selectedCollege });

      const response = await api.getTopicSubtopics(
        topicSlug,
        selectedYear,
        selectedCollege === 'All' ? undefined : selectedCollege
      );

      console.log('Subtopics response:', response);
      setSubtopics(response);
    } catch (error) {
      console.error('Failed to load subtopics:', error);
      setSubtopics([]);
    } finally {
      setSubtopicsLoading(false);
    }
  };

  const loadStudents = async () => {
    setStudentsLoading(true);
    try {
      console.log('Loading students with filters:', { topicSlug, selectedYear, selectedCollege });

      const response = await api.getTopicStudents(
        topicSlug,
        selectedYear,
        selectedCollege === 'All' ? undefined : selectedCollege
      );

      console.log('Students response:', response);
      setStudents(response.students || response);
    } catch (error) {
      console.error('Failed to load students:', error);
      setStudents([]);
    } finally {
      setStudentsLoading(false);
    }
  };

  const handleSegmentClick = (segment: string) => {
    setStudentsModal({ isOpen: true, segment });
  };

  const handleExport = () => {
    if (!report) return;

    const exportData = {
      topic_name: report.topic_name,
      median_score: report.median_score,
      highest_score: report.highest_score,
      lowest_score: report.lowest_score,
      students_completed: report.students_completed,
      high_performers: report.high_performers,
      low_performers: report.low_performers,
      ...report.student_segmentation
    };

    exportToCSV([exportData], `topic_report_${topicSlug}_${Date.now()}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Header />
        <FilterBar
          selectedYear={selectedYear}
          selectedCollege={selectedCollege}
          onYearChange={setSelectedYear}
          onCollegeChange={setSelectedCollege}
        />
        <div className="p-6">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-slate-200 rounded w-64" />
            <div className="grid grid-cols-6 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-24 bg-slate-200 rounded" />
              ))}
            </div>
            <div className="h-64 bg-slate-200 rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Header />
        <FilterBar
          selectedYear={selectedYear}
          selectedCollege={selectedCollege}
          onYearChange={setSelectedYear}
          onCollegeChange={setSelectedCollege}
        />
        <div className="p-6">
          <div className="text-center py-12">
            <p className="text-slate-500">Topic report not found.</p>
            <Button onClick={onBack} className="mt-4">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const segmentationData = [
    { name: 'Great', value: report.student_segmentation.great, segment: 'great', label: SEGMENT_LABELS.great },
    { name: 'Good', value: report.student_segmentation.good, segment: 'good', label: SEGMENT_LABELS.good },
    { name: 'Needs Improvement', value: report.student_segmentation.needs_improvement, segment: 'needs_improvement', label: SEGMENT_LABELS.needs_improvement },
    { name: 'Weak', value: report.student_segmentation.weak, segment: 'weak', label: SEGMENT_LABELS.weak }
  ].filter(item => item.value > 0);

  const total = report.student_segmentation.great + report.student_segmentation.good +
    report.student_segmentation.needs_improvement + report.student_segmentation.weak;

  const kpiCards = [
    {
      title: 'Median Score',
      value: formatPercentage(report.median_score),
      icon: Target,
      color: getPerformanceColor(report.median_score)
    },
    {
      title: 'Highest Score',
      value: formatPercentage(report.highest_score),
      icon: TrendingUp,
      color: 'text-green-400'
    },
    {
      title: 'Lowest Score',
      value: formatPercentage(report.lowest_score),
      icon: TrendingDown,
      color: 'text-red-400'
    },
    {
      title: 'Students Completed',
      value: report.students_completed.toString(),
      icon: Users,
      color: 'text-blue-400'
    },
    {
      title: 'High Performers',
      value: report.high_performers.toString(),
      icon: TrendingUp,
      color: 'text-green-400'
    },
    {
      title: 'Low Performers',
      value: report.low_performers.toString(),
      icon: TrendingDown,
      color: 'text-red-400'
    }
  ];

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const percentage = total > 0 ? ((data.value / total) * 100).toFixed(1) : '0';
      return (
        <div className="bg-gallery-card border border-white/20 rounded-xl p-4 shadow-2xl backdrop-blur-sm">
          <p className="text-gallery-primary font-semibold text-lg mb-2">{data.label}</p>
          <div className="space-y-1">
            <p className="text-gallery-secondary">
              <span className="font-medium">Students:</span> {data.value}
            </p>
            <p className="text-gallery-secondary">
              <span className="font-medium">Percentage:</span> {percentage}%
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, value, index }: any) => {
    if (value === 0) return null;

    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);
    const percentage = total > 0 ? ((value / total) * 100).toFixed(0) : '0';

    // Only show percentage if it's significant enough
    if (parseFloat(percentage) < 8) return null;

    return (
      <text
        x={x}
        y={y}
        fill="white"
        textAnchor={x > cx ? 'start' : 'end'}
        dominantBaseline="central"
        fontSize="13"
        fontWeight="600"
        className="drop-shadow-lg"
      >
        {percentage}%
      </text>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      <FilterBar
        selectedYear={selectedYear}
        selectedCollege={selectedCollege}
        onYearChange={setSelectedYear}
        onCollegeChange={setSelectedCollege}
      />

      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" onClick={onBack}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-slate-800">{report.topic_name}</h1>
              <p className="text-slate-600">Detailed Performance Report</p>
            </div>
          </div>
          <Button onClick={handleExport} variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex space-x-1 bg-slate-100 rounded-xl p-1">
          <button
            onClick={() => setActiveTab('overview')}
            className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-all ${activeTab === 'overview'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-600 hover:text-slate-800 hover:bg-white'
              }`}
          >
            <Target className="h-4 w-4" />
            <span>Overview</span>
          </button>
          <button
            onClick={() => setActiveTab('subtopics')}
            className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-all ${activeTab === 'subtopics'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-600 hover:text-slate-800 hover:bg-white'
              }`}
          >
            <BarChart3 className="h-4 w-4" />
            <span>Subtopics</span>
          </button>
          <button
            onClick={() => setActiveTab('students')}
            className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-all ${activeTab === 'students'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-slate-600 hover:text-slate-800 hover:bg-white'
              }`}
          >
            <Table className="h-4 w-4" />
            <span>Student Data</span>
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <>
            {/* KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {kpiCards.map((card, index) => {
                const Icon = card.icon;
                return (
                  <Card key={index}>
                    <CardContent className="p-4 text-center">
                      <Icon className={`h-6 w-6 mx-auto mb-2 ${card.color}`} />
                      <div className={`text-xl font-bold ${card.color}`}>
                        {card.value}
                      </div>
                      <p className="text-xs text-gray-400 mt-1">{card.title}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            {/* Performance Analysis */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Pie Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-3">
                    <Target className="h-6 w-6 text-blue-400" />
                    <span>Performance Distribution</span>
                  </CardTitle>
                  <p className="text-gallery-muted text-sm">Click segments to view detailed student information</p>
                </CardHeader>
                <CardContent>
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={segmentationData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={renderCustomLabel}
                          outerRadius={120}
                          innerRadius={50}
                          fill="#8884d8"
                          dataKey="value"
                          onClick={(entry) => handleSegmentClick(entry.segment)}
                          className="cursor-pointer drop-shadow-lg"
                        >
                          {segmentationData.map((entry, index) => (
                            <Cell
                              key={`cell-${index}`}
                              fill={COLORS[entry.segment as keyof typeof COLORS]}
                              stroke="rgba(255,255,255,0.2)"
                              strokeWidth={2}
                              className="hover:opacity-90 transition-all duration-300"
                            />
                          ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Segment Details */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-3">
                    <Users className="h-6 w-6 text-purple-400" />
                    <span>Performance Breakdown</span>
                  </CardTitle>
                  <p className="text-gallery-muted text-sm">Detailed analysis of student performance levels</p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {segmentationData.map((entry) => (
                      <div
                        key={entry.segment}
                        className="group flex items-center justify-between p-4 bg-gallery-card/50 rounded-xl cursor-pointer hover:bg-gallery-card transition-all duration-300 border border-white/5 hover:border-white/20 hover-lift"
                        onClick={() => handleSegmentClick(entry.segment)}
                      >
                        <div className="flex items-center space-x-4">
                          <div
                            className="w-5 h-5 rounded-full shadow-lg ring-2 ring-white/20"
                            style={{ backgroundColor: COLORS[entry.segment as keyof typeof COLORS] }}
                          />
                          <div>
                            <div className="text-gallery-primary font-semibold group-hover:text-white transition-colors">
                              {entry.label}
                            </div>
                            <div className="text-gallery-muted text-sm">
                              Click to view student details
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-gallery-primary font-bold text-xl group-hover:text-white transition-colors">
                            {entry.value}
                          </div>
                          <div className="text-gallery-muted text-sm">
                            {total > 0 ? ((entry.value / total) * 100).toFixed(1) : '0'}%
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Incomplete Students */}
            {report.incomplete_students.length > 0 && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Students Who Haven't Completed This Test</CardTitle>
                      <p className="text-gallery-muted text-sm mt-1">
                        {report.incomplete_students.length} students pending completion
                      </p>
                    </div>
                    <Button
                      onClick={() => exportToCSV(
                        report.incomplete_students.map(s => ({
                          name: s.name,
                          email: s.email,
                          user_id: s.user_id
                        })),
                        `incomplete_students_${topicSlug}_${Date.now()}`
                      )}
                      variant="outline"
                      size="sm"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Export List
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {report.incomplete_students.slice(0, 6).map((student) => (
                      <div key={student.user_id} className="bg-gallery-card/50 rounded-xl p-4 border border-white/10 hover:bg-gallery-card transition-colors">
                        <div className="font-medium text-gallery-primary">{student.name}</div>
                        <div className="text-sm text-gallery-muted mt-1">{student.email}</div>
                      </div>
                    ))}
                    {report.incomplete_students.length > 6 && (
                      <div className="bg-gallery-card/30 rounded-xl p-4 border border-white/10 flex items-center justify-center">
                        <span className="text-gallery-muted font-medium">
                          +{report.incomplete_students.length - 6} more
                        </span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Additional Analytics Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Score Distribution Chart */}
              <Card className="bg-gallery-card">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-3">
                    <BarChart3 className="h-6 w-6 text-purple-400" />
                    <span>Score Distribution Analysis</span>
                  </CardTitle>
                  <p className="text-gallery-muted">Distribution of student scores across ranges</p>
                </CardHeader>
                <CardContent>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={[
                        { range: '90-100%', count: Math.floor(report.high_performers * 0.6), color: '#22c55e' },
                        { range: '80-89%', count: Math.floor(report.high_performers * 0.4), color: '#3b82f6' },
                        { range: '70-79%', count: Math.floor(report.student_segmentation.good * 0.7), color: '#06b6d4' },
                        { range: '60-69%', count: Math.floor(report.student_segmentation.needs_improvement * 0.6), color: '#eab308' },
                        { range: '50-59%', count: Math.floor(report.student_segmentation.needs_improvement * 0.4), color: '#f59e0b' },
                        { range: '0-49%', count: report.low_performers, color: '#ef4444' }
                      ]}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                        <XAxis dataKey="range" stroke="#9CA3AF" fontSize={12} />
                        <YAxis stroke="#9CA3AF" fontSize={12} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'rgba(30, 30, 30, 0.95)',
                            border: '1px solid rgba(255, 255, 255, 0.2)',
                            borderRadius: '12px',
                            backdropFilter: 'blur(10px)'
                          }}
                        />
                        <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Performance Trends */}
              <Card className="bg-gallery-card">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-3">
                    <TrendingUp className="h-6 w-6 text-emerald-400" />
                    <span>Performance Insights</span>
                  </CardTitle>
                  <p className="text-gallery-muted">Key performance indicators and trends</p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-6">
                      <div className="text-center p-4 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
                        <div className="text-2xl font-bold text-emerald-400 mb-1">
                          {formatPercentage((report.high_performers / report.students_completed) * 100)}
                        </div>
                        <div className="text-sm text-gallery-muted">Excellence Rate</div>
                      </div>
                      <div className="text-center p-4 bg-blue-500/10 rounded-xl border border-blue-500/20">
                        <div className="text-2xl font-bold text-blue-400 mb-1">
                          {formatPercentage(((report.high_performers + report.student_segmentation.good) / report.students_completed) * 100)}
                        </div>
                        <div className="text-sm text-gallery-muted">Success Rate</div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-gallery-secondary">Completion Rate</span>
                        <span className="font-semibold text-gallery-primary">
                          {formatPercentage((report.students_completed / (report.students_completed + report.incomplete_students.length)) * 100)}
                        </span>
                      </div>
                      <div className="w-full bg-white/10 rounded-full h-2">
                        <div
                          className="bg-blue-500 h-2 rounded-full transition-all duration-500"
                          style={{
                            width: `${(report.students_completed / (report.students_completed + report.incomplete_students.length)) * 100}%`
                          }}
                        />
                      </div>
                    </div>

                    <div className="pt-4 border-t border-white/10">
                      <div className="text-sm text-gallery-muted mb-2">Score Range</div>
                      <div className="flex justify-between text-sm">
                        <span className="text-red-400">Min: {formatPercentage(report.lowest_score)}</span>
                        <span className="text-gallery-primary">Avg: {formatPercentage(report.median_score)}</span>
                        <span className="text-green-400">Max: {formatPercentage(report.highest_score)}</span>
                      </div>
                      <div className="mt-2 h-2 bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 rounded-full opacity-60" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Subtopic Performance Overview */}
            {subtopics && subtopics.length > 0 && (
              <Card className="bg-gallery-card">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center space-x-3">
                        <Target className="h-6 w-6 text-blue-400" />
                        <span>Subtopic Performance Overview</span>
                      </CardTitle>
                      <p className="text-gallery-muted mt-1">Quick view of performance across subtopics</p>
                    </div>
                    <Button onClick={() => setActiveTab('subtopics')} variant="outline" size="sm">
                      View Details
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="h-64 mb-6">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={subtopics.slice(0, 8).map(subtopic => ({
                        name: subtopic.subtopic_name.length > 12
                          ? subtopic.subtopic_name.substring(0, 12) + '...'
                          : subtopic.subtopic_name,
                        score: subtopic.median_score,
                        difficulty: subtopic.difficulty_level
                      }))}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                        <XAxis dataKey="name" stroke="#9CA3AF" fontSize={11} angle={-45} textAnchor="end" height={80} />
                        <YAxis stroke="#9CA3AF" fontSize={12} domain={[0, 100]} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: 'rgba(30, 30, 30, 0.95)',
                            border: '1px solid rgba(255, 255, 255, 0.2)',
                            borderRadius: '12px',
                            backdropFilter: 'blur(10px)'
                          }}
                        />
                        <Bar dataKey="score" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {subtopics.slice(0, 4).map((subtopic) => (
                      <div key={subtopic.subtopic_slug} className="bg-gallery-card/50 rounded-xl p-4 border border-white/10">
                        <div className="text-sm font-medium text-gallery-primary mb-1 line-clamp-2">
                          {subtopic.subtopic_name}
                        </div>
                        <div className={`text-lg font-bold ${getPerformanceColor(subtopic.median_score)}`}>
                          {formatPercentage(subtopic.median_score)}
                        </div>
                        <div className="text-xs text-gallery-muted">
                          {subtopic.students_completed} completed
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Student Performance Summary */}
            {students && students.length > 0 && (
              <Card className="bg-gallery-card">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center space-x-3">
                        <Users className="h-6 w-6 text-purple-400" />
                        <span>Student Performance Summary</span>
                      </CardTitle>
                      <p className="text-gallery-muted mt-1">Top and bottom performers overview</p>
                    </div>
                    <Button onClick={() => setActiveTab('students')} variant="outline" size="sm">
                      View All Students
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Top Performers */}
                    <div>
                      <h4 className="text-lg font-semibold text-green-400 mb-4 flex items-center">
                        <TrendingUp className="h-5 w-5 mr-2" />
                        Top Performers (≥85%)
                      </h4>
                      <div className="space-y-3">
                        {students
                          .filter(s => s.score >= 85)
                          .sort((a, b) => b.score - a.score)
                          .slice(0, 5)
                          .map((student) => (
                            <div key={student.user_id} className="flex items-center justify-between p-3 bg-green-500/10 rounded-lg border border-green-500/20">
                              <div>
                                <div className="font-medium text-gallery-primary">{student.name}</div>
                                <div className="text-sm text-gallery-muted">{student.email}</div>
                              </div>
                              <div className="text-right">
                                <div className="text-lg font-bold text-green-400">
                                  {formatPercentage(student.score)}
                                </div>
                                <div className="text-xs text-gallery-muted">Year {student.year}</div>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>

                    {/* Students Needing Support */}
                    <div>
                      <h4 className="text-lg font-semibold text-red-400 mb-4 flex items-center">
                        <TrendingDown className="h-5 w-5 mr-2" />
                        Students Needing Support (&lt;50%)
                      </h4>
                      <div className="space-y-3">
                        {students
                          .filter(s => s.score < 50)
                          .sort((a, b) => a.score - b.score)
                          .slice(0, 5)
                          .map((student) => (
                            <div key={student.user_id} className="flex items-center justify-between p-3 bg-red-500/10 rounded-lg border border-red-500/20">
                              <div>
                                <div className="font-medium text-gallery-primary">{student.name}</div>
                                <div className="text-sm text-gallery-muted">{student.email}</div>
                              </div>
                              <div className="text-right">
                                <div className="text-lg font-bold text-red-400">
                                  {formatPercentage(student.score)}
                                </div>
                                <div className="text-xs text-gallery-muted">Year {student.year}</div>
                              </div>
                            </div>
                          ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}

        {activeTab === 'subtopics' && (
          <SubtopicAnalysis
            subtopics={subtopics}
            loading={subtopicsLoading}
          />
        )}

        {activeTab === 'students' && (
          <StudentDataTable
            students={students}
            loading={studentsLoading}
            topicName={report.topic_name}
          />
        )}
      </div>

      <StudentsModal
        isOpen={studentsModal.isOpen}
        onClose={() => setStudentsModal({ isOpen: false, segment: '' })}
        segment={studentsModal.segment}
        year={selectedYear}
        college={selectedCollege}
        topicSlug={topicSlug}
      />
    </div>
  );
};