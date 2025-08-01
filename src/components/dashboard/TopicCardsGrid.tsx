import React from 'react';
import { Users, TrendingUp, TrendingDown, Lock, CheckCircle, Calendar, ChevronDown, ChevronRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { TopicCard } from '../../types';
import { formatPercentage, getPerformanceColor, parseMongoValue, parseMongoDate } from '../../lib/utils';

interface TopicCardsGridProps {
  topics: TopicCard[];
  loading: boolean;
  onTopicClick: (topicSlug: string) => void;
}

export const TopicCardsGrid: React.FC<TopicCardsGridProps> = ({
  topics,
  loading,
  onTopicClick
}) => {
  const [expandedCategories, setExpandedCategories] = React.useState<Set<string>>(new Set());

  // Group topics by category
  const groupedTopics = React.useMemo(() => {
    const groups: Record<string, TopicCard[]> = {};
    topics.forEach(topic => {
      const category = topic.category || 'General';
      if (!groups[category]) {
        groups[category] = [];
      }
      groups[category].push(topic);
    });
    return groups;
  }, [topics]);

  const toggleCategory = (category: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(category)) {
      newExpanded.delete(category);
    } else {
      newExpanded.add(category);
    }
    setExpandedCategories(newExpanded);
  };

  // Auto-expand categories on initial load
  React.useEffect(() => {
    if (Object.keys(groupedTopics).length > 0 && expandedCategories.size === 0) {
      setExpandedCategories(new Set(Object.keys(groupedTopics)));
    }
  }, [groupedTopics]);
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <Card key={i} className="animate-pulse bg-gallery-card">
            <CardHeader className="pb-4">
              <div className="h-5 bg-white/10 rounded-lg mb-3" />
              <div className="h-4 bg-white/10 rounded-lg w-2/3" />
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-4">
                <div className="h-10 bg-white/10 rounded-lg" />
                <div className="h-3 bg-white/10 rounded-lg" />
                <div className="flex justify-between">
                  <div className="h-4 bg-white/10 rounded-lg w-16" />
                  <div className="h-4 bg-white/10 rounded-lg w-16" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!topics.length) {
    return (
      <Card className="bg-gallery-card">
        <CardContent className="text-center py-16">
          <Calendar className="h-12 w-12 text-slate-400 mx-auto mb-4" />
          <p className="text-gallery-secondary text-lg">No topics found for the selected filters.</p>
          <p className="text-gallery-muted text-sm mt-2">Try adjusting your filter criteria.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-8">
      {Object.entries(groupedTopics).map(([category, categoryTopics]) => {
        const isExpanded = expandedCategories.has(category);
        
        return (
          <div key={category} className="space-y-4">
            <button
              onClick={() => toggleCategory(category)}
              className="flex items-center space-x-3 text-left w-full p-4 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
            >
              {isExpanded ? (
                <ChevronDown className="h-5 w-5 text-slate-600" />
              ) : (
                <ChevronRight className="h-5 w-5 text-slate-600" />
              )}
              <h3 className="text-2xl font-bold text-slate-800">{category}</h3>
              <span className="text-base text-slate-500 bg-slate-200 px-3 py-2 rounded-full">
                {categoryTopics.length} topics
              </span>
            </button>
            
            {isExpanded && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
                {categoryTopics.map((topic) => {
        // Parse values safely
        const medianScore = parseMongoValue(topic.median_score, 0);
        const studentsCompleted = parseMongoValue(topic.students_completed, 0);
        const totalStudents = parseMongoValue(topic.total_students, 1); // Avoid division by zero
        const highPerformers = parseMongoValue(topic.high_performers, 0);
        const lowPerformers = parseMongoValue(topic.low_performers, 0);
        
        const completionPercentage = totalStudents > 0 
          ? (studentsCompleted / totalStudents) * 100 
          : 0;
          
        const isOpen = topic.test_status !== 'locked';

        return (
          <Card
            key={topic.topic_slug}
            clickable
            onClick={() => onTopicClick(topic.topic_slug)}
            className="bg-white hover-lift border-slate-200 cursor-pointer shadow-sm hover:shadow-md transition-all"
          >
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between mb-2">
                <CardTitle className="text-base line-clamp-2 text-slate-800 font-semibold leading-tight flex-1">
                  {topic.topic_name}
                </CardTitle>
                <div className="flex items-center space-x-1 ml-2 flex-shrink-0">
                  {isOpen ? (
                    <CheckCircle className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <Lock className="h-4 w-4 text-amber-600" />
                  )}
                </div>
              </div>
            </CardHeader>

<CardContent className="space-y-4 pt-0">
              <div className="flex items-center justify-between">
                <div>
                  <div className={`text-2xl font-bold ${getPerformanceColor(medianScore)}`}>
                    {formatPercentage(medianScore)}
                  </div>
                  <p className="text-sm text-gallery-muted mt-1">Median Score</p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-slate-500">Completion</span>
                  <span className="text-slate-700 font-medium text-sm">
                    {studentsCompleted} of {totalStudents}
                  </span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div
                    className="bg-blue-500 h-2 rounded-full transition-all duration-500 ease-out"
                    style={{ width: `${Math.min(completionPercentage, 100)}%` }}
                  />
                </div>
                <p className="text-sm text-slate-500 text-center">
                  {formatPercentage(completionPercentage)} completed
                </p>
              </div>

              <div className="flex justify-between items-center text-xs pt-2 border-t border-white/10">
                <div className="flex items-center space-x-1">
                  <TrendingUp className="h-3 w-3 text-green-500" />
                  <span className="text-slate-500">High:</span>
                  <span className="text-green-600 font-semibold">{highPerformers}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <TrendingDown className="h-3 w-3 text-red-500" />
                  <span className="text-slate-500">Low:</span>
                  <span className="text-red-600 font-semibold">{lowPerformers}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};