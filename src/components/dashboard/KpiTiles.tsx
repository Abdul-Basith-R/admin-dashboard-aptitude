import React from 'react';
import { Users, FileText, Target, TrendingUp, AlertTriangle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { OverviewStats } from '../../types';
import { formatNumber, formatPercentage, parseMongoValue } from '../../lib/utils';

interface KpiTilesProps {
  stats: OverviewStats | null;
  loading: boolean;
}

export const KpiTiles: React.FC<KpiTilesProps> = ({ stats, loading }) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-8">
        {Array.from({ length: 5 }).map((_, i) => (
          <Card key={i} className="animate-pulse bg-white shadow-sm">
            <CardContent className="p-8">
              <div className="h-4 bg-slate-200 rounded-lg mb-3" />
              <div className="h-10 bg-slate-200 rounded-lg mb-4" />
              <div className="h-3 bg-slate-200 rounded-lg w-2/3" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!stats) return null;

  // Parse values safely
  const activeTestTakers = {
    total: parseMongoValue(stats.active_test_takers?.total, 0),
    last_7_days: parseMongoValue(stats.active_test_takers?.last_7_days, 0),
    today: parseMongoValue(stats.active_test_takers?.today, 0)
  };
  
  const testsTaken = {
    total: parseMongoValue(stats.tests_taken?.total, 0),
    last_7_days: parseMongoValue(stats.tests_taken?.last_7_days, 0),
    today: parseMongoValue(stats.tests_taken?.today, 0)
  };
  
  const avgTopicsCompleted = parseMongoValue(stats.avg_topics_completed, 0);
  const medianScore = parseMongoValue(stats.median_score, 0);
  const overdueTopics = parseMongoValue(stats.overdue_topics, 0);

  const tiles = [
    {
      title: 'Active Test Takers',
      icon: Users,
      value: formatNumber(activeTestTakers.total),
      subtitle: `${formatNumber(activeTestTakers.last_7_days)} this week • ${formatNumber(activeTestTakers.today)} today`,
      color: 'text-blue-600'
    },
    {
      title: 'Tests Taken',
      icon: FileText,
      value: formatNumber(testsTaken.total),
      subtitle: `${formatNumber(testsTaken.last_7_days)} this week • ${formatNumber(testsTaken.today)} today`,
      color: 'text-emerald-600'
    },
    {
      title: 'Avg Topics Completed',
      icon: Target,
      value: `${avgTopicsCompleted.toFixed(1)}`,
      subtitle: 'Per student average',
      color: 'text-purple-600'
    },
    {
      title: 'Median Score',
      icon: TrendingUp,
      value: formatPercentage(medianScore),
      subtitle: 'Overall performance',
      color: medianScore >= 70 ? 'text-emerald-600' : medianScore >= 50 ? 'text-amber-600' : 'text-orange-600'
    },
    {
      title: 'Overdue Topics',
      icon: AlertTriangle,
      value: formatNumber(overdueTopics),
      subtitle: 'Past due date',
      color: overdueTopics > 0 ? 'text-orange-600' : 'text-slate-500'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-8">
      {tiles.map((tile, index) => {
        const Icon = tile.icon;
        return (
          <Card key={index} className="bg-white hover-lift border-slate-200 shadow-sm hover:shadow-md transition-all">
            <CardContent className="p-8">
              <div className="flex items-center justify-between mb-6">
                <CardTitle className="text-base font-medium text-slate-600 uppercase tracking-wider">
                  {tile.title}
                </CardTitle>
                <Icon className={`h-6 w-6 ${tile.color}`} />
              </div>
                <div className={`text-4xl font-bold ${tile.color} mb-3`}>
                {tile.value}
              </div>
              <p className="text-base text-slate-500 leading-relaxed">
                {tile.subtitle}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};