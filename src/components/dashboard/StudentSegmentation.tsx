import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { StudentSegmentation as SegmentationType } from '../../types';

interface StudentSegmentationProps {
  segmentation: SegmentationType | null;
  loading: boolean;
  onSegmentClick: (segment: string) => void;
}

const COLORS = {
  great: '#059669',
  good: '#3b82f6',
  needs_improvement: '#f59e0b',
  weak: '#ea580c'
};

const SEGMENT_LABELS = {
  great: 'Excellent Performance',
  good: 'Good Performance',
  needs_improvement: 'Needs Support',
  weak: 'Requires Attention'
};

const SEGMENT_DESCRIPTIONS = {
  great: '≥85% - Outstanding results',
  good: '70-84% - Solid understanding',
  needs_improvement: '50-69% - Room for growth',
  weak: '<50% - Additional support needed'
};

export const StudentSegmentation: React.FC<StudentSegmentationProps> = ({
  segmentation,
  loading,
  onSegmentClick
}) => {
  if (loading) {
    return (
      <Card className="col-span-full bg-gallery-card">
        <CardHeader>
          <CardTitle className="text-3xl font-bold text-slate-800 mb-2">
            Student Performance Overview
          </CardTitle>
          <p className="text-slate-600 text-lg">Understanding how our students are performing</p>
        </CardHeader>
        <CardContent>
          <div className="h-80 flex items-center justify-center">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-500/20 border-t-blue-500" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!segmentation) return null;

  const data = [
    { 
      name: 'Excellent', 
      value: segmentation.great, 
      segment: 'great', 
      label: SEGMENT_LABELS.great,
      description: SEGMENT_DESCRIPTIONS.great
    },
    { 
      name: 'Good', 
      value: segmentation.good, 
      segment: 'good', 
      label: SEGMENT_LABELS.good,
      description: SEGMENT_DESCRIPTIONS.good
    },
    { 
      name: 'Needs Support', 
      value: segmentation.needs_improvement, 
      segment: 'needs_improvement', 
      label: SEGMENT_LABELS.needs_improvement,
      description: SEGMENT_DESCRIPTIONS.needs_improvement
    },
    { 
      name: 'Requires Attention', 
      value: segmentation.weak, 
      segment: 'weak', 
      label: SEGMENT_LABELS.weak,
      description: SEGMENT_DESCRIPTIONS.weak
    }
  ].filter(item => item.value > 0);

  const total = segmentation.great + segmentation.good + segmentation.needs_improvement + segmentation.weak;

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const percentage = total > 0 ? ((data.value / total) * 100).toFixed(1) : '0';
      return (
        <div className="bg-gallery-card border border-white/20 rounded-xl p-4 shadow-2xl backdrop-blur-sm">
          <p className="text-gallery-primary font-semibold text-lg mb-1">{data.label}</p>
          <p className="text-gallery-secondary text-sm mb-2">{data.description}</p>
          <div className="flex items-center justify-between">
            <span className="text-gallery-primary font-bold text-xl">{data.value}</span>
            <span className="text-gallery-muted text-sm">({percentage}%)</span>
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
    if (parseFloat(percentage) < 5) return null;

    return (
      <text 
        x={x} 
        y={y} 
        fill="white" 
        textAnchor={x > cx ? 'start' : 'end'} 
        dominantBaseline="central"
        fontSize="14"
        fontWeight="600"
        className="drop-shadow-lg"
      >
        {percentage}%
      </text>
    );
  };

  const CustomLegend = ({ data }: { data: any[] }) => {
    return (
      <div className="space-y-4">
        <h3 className="text-xl font-semibold text-slate-800 mb-4">Performance Breakdown</h3>
        {data.map((entry, index) => (
          <div
            key={entry.segment}
            className="group flex items-center justify-between p-4 bg-slate-50 rounded-xl cursor-pointer hover:bg-slate-100 transition-all duration-300 border border-slate-200"
            onClick={() => onSegmentClick(entry.segment)}
          >
            <div className="flex items-center space-x-4">
              <div 
                className="w-5 h-5 rounded-full shadow-lg ring-2 ring-white/10"
                style={{ backgroundColor: COLORS[entry.segment as keyof typeof COLORS] }}
              />
              <div>
                <div className="text-slate-800 font-semibold transition-colors text-base">
                  {entry.label}
                </div>
                <div className="text-slate-600 text-base">
                  {entry.description}
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-slate-800 font-bold text-xl transition-colors">
                {entry.value}
              </div>
              <div className="text-slate-600 text-base">
                {total > 0 ? ((entry.value / total) * 100).toFixed(1) : '0'}%
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <Card className="col-span-full bg-gallery-card">
      <CardHeader className="pb-6">
       <CardTitle className="text-3xl font-bold text-slate-800 mb-2">
          Student Performance Overview
        </CardTitle>
        <p className="text-slate-600 text-lg">
          Click on any segment to view detailed student information and performance metrics
        </p>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="flex flex-col items-center">
            <h3 className="text-lg font-semibold text-gallery-primary mb-6">Distribution Chart</h3>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={renderCustomLabel}
                    outerRadius={120}
                    innerRadius={40}
                    fill="#8884d8"
                    dataKey="value"
                    onClick={(entry) => onSegmentClick(entry.segment)}
                    className="cursor-pointer"
                  >
                    {data.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={COLORS[entry.segment as keyof typeof COLORS]}
                        stroke="rgba(255,255,255,0.1)"
                        strokeWidth={2}
                        className="hover:opacity-80 transition-opacity duration-300 drop-shadow-lg"
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div>
            <CustomLegend data={data} />
          </div>
        </div>

        {total === 0 && (
          <div className="text-center py-12">
            <div className="text-gallery-muted text-lg">
              No student data available for the selected filters
            </div>
            <p className="text-gallery-muted text-sm mt-2">
              Try adjusting your year or department filters to see performance data
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};