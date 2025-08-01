import React, { useState, useEffect } from 'react';
import { Header } from './Header';
import { FilterBar } from './FilterBar';
import { KpiTiles } from './KpiTiles';
import { StudentSegmentation } from './StudentSegmentation';
import { TopicCardsGrid } from './TopicCardsGrid';
import { StudentsModal } from './StudentsModal';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { AlertTriangle, Users, Clock, Download } from 'lucide-react';
import { Button } from '../ui/Button';
import { api } from '../../lib/api';
import { OverviewStats, StudentSegmentation as SegmentationType, TopicCard } from '../../types';
import { exportToCSV } from '../../lib/utils';

interface OverviewProps {
  onTopicClick: (topicSlug: string) => void;
}

export const Overview: React.FC<OverviewProps> = ({ onTopicClick }) => {
  const [selectedYear, setSelectedYear] = useState<number>(4); // Default to 4th year
  const [selectedCollege, setSelectedCollege] = useState('All'); // Default to All
  const [overviewStats, setOverviewStats] = useState<OverviewStats | null>(null);
  const [segmentation, setSegmentation] = useState<SegmentationType | null>(null);
  const [topicCards, setTopicCards] = useState<TopicCard[]>([]);
  const [loading, setLoading] = useState({
    stats: true,
    segmentation: true,
    topics: true
  });
  const [studentsModal, setStudentsModal] = useState<{
    isOpen: boolean;
    segment: string;
  }>({ isOpen: false, segment: '' });

  const loadData = async () => {
    if (!selectedYear || !selectedCollege) {
      return;
    }

    setLoading({ stats: true, segmentation: true, topics: true });

    try {
      console.log('Loading data with filters:', { selectedYear, selectedCollege });

      // Call all three APIs
      const [statsResponse, segmentationResponse, topicsResponse] = await Promise.all([
        api.getOverviewStats(selectedYear, selectedCollege === 'All' ? undefined : selectedCollege),
        api.getStudentSegmentation(selectedYear, selectedCollege === 'All' ? undefined : selectedCollege),
        api.getTopicCards(selectedYear, selectedCollege === 'All' ? undefined : selectedCollege)
      ]);

      console.log('API responses:', { statsResponse, segmentationResponse, topicsResponse });

      setOverviewStats(statsResponse);
      setSegmentation(segmentationResponse);
      setTopicCards(topicsResponse);
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading({ stats: false, segmentation: false, topics: false });
    }
  };

  useEffect(() => {
    if (selectedYear && selectedCollege) {
      loadData();
    }
  }, [selectedYear, selectedCollege]);

  const handleSegmentClick = (segment: string) => {
    setStudentsModal({ isOpen: true, segment });
  };

  // Mock data for students who missed multiple tests - should come from API
  const studentsWithMissedTests = [
    { 
      name: 'John Doe', 
      email: 'john.doe@example.com', 
      rollNumber: 'CS001',
      missedTests: 3, 
      year: 4, 
      college: 'Computer Science' 
    },
    { 
      name: 'Jane Smith', 
      email: 'jane.smith@example.com', 
      rollNumber: 'EC002',
      missedTests: 2, 
      year: 3, 
      college: 'Electronics' 
    },
    { 
      name: 'Mike Johnson', 
      email: 'mike.j@example.com', 
      rollNumber: 'ME003',
      missedTests: 4, 
      year: 4, 
      college: 'Mechanical' 
    },
    { 
      name: 'Sarah Wilson', 
      email: 'sarah.w@example.com', 
      rollNumber: 'CE004',
      missedTests: 2, 
      year: 2, 
      college: 'Civil' 
    },
  ];

  const handleExportMissedTests = () => {
    const exportData = studentsWithMissedTests.map(student => ({
      name: student.name,
      email: student.email,
      rollNumber: student.rollNumber,
      missedTests: student.missedTests,
      year: student.year,
      college: student.college
    }));
    
    exportToCSV(exportData, `students_missed_multiple_tests_${Date.now()}`);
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

      <main className="px-16 py-8 space-y-12">
        {/* Welcome Section */}
        <div className="text-center space-y-4">
          <h2 className="text-4xl font-bold text-slate-800">Analytics Overview</h2>
          <p className="text-slate-600 text-xl max-w-2xl mx-auto">
            Comprehensive insights into student performance and test analytics
          </p>
        </div>
        
        <KpiTiles stats={overviewStats} loading={loading.stats} />
        
        <StudentSegmentation
          segmentation={segmentation}
          loading={loading.segmentation}
          onSegmentClick={handleSegmentClick}
        />

        {/* Students with Multiple Missed Tests */}
        <Card className="bg-white shadow-sm border-slate-200">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center space-x-3">
                  <AlertTriangle className="h-6 w-6 text-orange-500" />
                  <span>Students with Multiple Missed Tests</span>
                </CardTitle>
                <p className="text-slate-600 mt-1 text-base">Students who have missed 25% or more of their test due dates</p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <div className="text-2xl font-bold text-orange-500">{studentsWithMissedTests.length}</div>
                  <div className="text-sm text-slate-500">Students</div>
                </div>
                <Button onClick={handleExportMissedTests} variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Export List
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {studentsWithMissedTests.map((student, index) => (
                <div key={index} className="bg-orange-50 border border-orange-200 rounded-xl p-4 hover:bg-orange-100 transition-colors">
                  <div className="flex items-center justify-between mb-2">
                    <div className="font-medium text-slate-800 text-base">{student.name}</div>
                    <div className="bg-orange-500 text-white text-xs px-2 py-1 rounded-full font-medium">
                      {student.missedTests} missed
                    </div>
                  </div>
                  <div className="text-base text-slate-600 mb-1">{student.email}</div>
                  <div className="text-xs text-slate-500 mb-1">Roll: {student.rollNumber}</div>
                  <div className="text-xs text-slate-500">Year {student.year} • {student.college}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

       <div className="px-16 py-6 space-y-6">
          <div className="text-center space-y-2">
            <h3 className="text-3xl font-bold text-slate-800">Topic Performance</h3>
            <p className="text-slate-600 text-lg">Click on any topic card to view detailed analytics</p>
          </div>
          <TopicCardsGrid
            topics={topicCards}
            loading={loading.topics}
            onTopicClick={onTopicClick}
          />
        </div>
      </main>

      <StudentsModal
        isOpen={studentsModal.isOpen}
        onClose={() => setStudentsModal({ isOpen: false, segment: '' })}
        segment={studentsModal.segment}
        year={selectedYear}
        college={selectedCollege === 'All' ? undefined : selectedCollege}
      />
    </div>
  );
};