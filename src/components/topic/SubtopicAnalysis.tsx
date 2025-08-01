import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, TrendingDown, Target, Users } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { SubtopicAnalysis as SubtopicAnalysisType } from '../../types';
import { formatPercentage, getPerformanceColor } from '../../lib/utils';

interface SubtopicAnalysisProps {
  subtopics: SubtopicAnalysisType[];
  loading: boolean;
}

const DIFFICULTY_COLORS = {
  Easy: 'text-green-400',
  Medium: 'text-yellow-400',
  Hard: 'text-red-400'
};

const DIFFICULTY_BG = {
  Easy: 'bg-green-500/20',
  Medium: 'bg-yellow-500/20',
  Hard: 'bg-red-500/20'
};

export const SubtopicAnalysis: React.FC<SubtopicAnalysisProps> = ({
  subtopics,
  loading
}) => {
  console.log('SubtopicAnalysis - subtopics:', subtopics, 'loading:', loading);

  if (loading) {
    return (
      <Card className="bg-gallery-card">
        <CardHeader>
          <div className="h-6 bg-white/10 rounded w-48 animate-pulse" />
        </CardHeader>
        <CardContent>
          <div className="h-64 bg-white/5 rounded animate-pulse" />
        </CardContent>
      </Card>
    );
  }

  if (!subtopics || !subtopics.length) {
    return (
      <Card className="bg-gallery-card">
        <CardHeader>
          <CardTitle className="flex items-center space-x-3">
            <Target className="h-6 w-6 text-blue-400" />
            <span>Subtopic Performance Analysis</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Target className="h-12 w-12 text-gallery-muted mx-auto mb-4" />
            <p className="text-gallery-secondary text-lg mb-2">No subtopic data available</p>
            <p className="text-gallery-muted text-sm">This topic may not have subtopic breakdown or data is still being processed.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const chartData = subtopics.map(subtopic => ({
    name: subtopic.subtopic_name.length > 15 
      ? subtopic.subtopic_name.substring(0, 15) + '...' 
      : subtopic.subtopic_name,
    fullName: subtopic.subtopic_name,
    score: subtopic.median_score,
    completed: subtopic.students_completed,
    difficulty: subtopic.difficulty_level
  }));

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-gallery-card border border-white/20 rounded-xl p-4 shadow-2xl backdrop-blur-sm">
          <p className="text-gallery-primary font-semibold mb-2">{data.fullName}</p>
          <div className="space-y-1">
            <p className="text-gallery-secondary">
              <span className="font-medium">Score:</span> {formatPercentage(data.score)}
            </p>
            <p className="text-gallery-secondary">
              <span className="font-medium">Completed:</span> {data.completed} students
            </p>
            <p className="text-gallery-secondary">
              <span className="font-medium">Difficulty:</span> 
              <span className={`ml-1 ${DIFFICULTY_COLORS[data.difficulty as keyof typeof DIFFICULTY_COLORS]}`}>
                {data.difficulty}
              </span>
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-8">
      {/* Chart Section */}
      <Card className="bg-gallery-card">
        <CardHeader>
          <CardTitle className="flex items-center space-x-3">
            <Target className="h-6 w-6 text-blue-400" />
            <span>Subtopic Performance Overview</span>
          </CardTitle>
          <p className="text-gallery-muted">Median scores across different subtopics</p>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                <XAxis 
                  dataKey="name" 
                  stroke="#9CA3AF"
                  fontSize={12}
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis 
                  stroke="#9CA3AF"
                  fontSize={12}
                  domain={[0, 100]}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar 
                  dataKey="score" 
                  fill="#3B82F6"
                  radius={[4, 4, 0, 0]}
                  className="hover:opacity-80 transition-opacity"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {subtopics.map((subtopic) => (
          <Card key={subtopic.subtopic_slug} className="bg-gallery-card hover-lift">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between mb-2">
                <CardTitle className="text-lg line-clamp-2">{subtopic.subtopic_name}</CardTitle>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${DIFFICULTY_BG[subtopic.difficulty_level]} ${DIFFICULTY_COLORS[subtopic.difficulty_level]}`}>
                  {subtopic.difficulty_level}
                </span>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <div className="text-center">
                <div className={`text-3xl font-bold ${getPerformanceColor(subtopic.median_score)}`}>
                  {formatPercentage(subtopic.median_score)}
                </div>
                <p className="text-sm text-gallery-muted">Median Score</p>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/10">
                <div className="text-center">
                  <div className="flex items-center justify-center mb-1">
                    <Users className="h-4 w-4 text-blue-400" />
                  </div>
                  <div className="text-sm font-semibold text-gallery-primary">{subtopic.students_completed}</div>
                  <div className="text-xs text-gallery-muted">Completed</div>
                </div>
                
                <div className="text-center">
                  <div className="flex items-center justify-center mb-1">
                    <TrendingUp className="h-4 w-4 text-green-400" />
                  </div>
                  <div className="text-sm font-semibold text-green-400">{subtopic.high_performers}</div>
                  <div className="text-xs text-gallery-muted">High</div>
                </div>
                
                <div className="text-center">
                  <div className="flex items-center justify-center mb-1">
                    <TrendingDown className="h-4 w-4 text-red-400" />
                  </div>
                  <div className="text-sm font-semibold text-red-400">{subtopic.low_performers}</div>
                  <div className="text-xs text-gallery-muted">Low</div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};