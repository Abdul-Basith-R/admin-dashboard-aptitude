// types/index.ts

export interface Student {
  user_id: string;
  name: string;
  username: string;
  email: string;
  rollNumber?: string; // Added roll number field
  score: number;
  year: number;
  college: string;
  completion_date?: string;
  time_taken?: number; // in seconds
}

export interface OverviewStats {
  active_test_takers: {
    total: number;
    last_7_days: number;
    today: number;
  };
  tests_taken: {
    total: number;
    last_7_days: number;
    today: number;
  };
  avg_topics_completed: number;
  median_score: number;
  overdue_topics: number;
}

export interface StudentSegmentation {
  great: number; // ≥85%
  good: number; // 70-84%
  needs_improvement: number; // 50-69%
  weak: number; // <50%
}

export interface TopicCard {
  topic_slug: string;
  topic_name: string;
  category?: string;
  median_score: number;
  students_completed: number;
  total_students: number;
  high_performers: number; // ≥70%
  low_performers: number; // <50%
  test_status: 'open' | 'locked';
  due_date?: string;
}

export interface TopicReport {
  topic_name: string;
  topic_slug: string;
  median_score: number;
  highest_score: number;
  lowest_score: number;
  students_completed: number;
  high_performers: number; // ≥70%
  low_performers: number; // <50%
  student_segmentation: StudentSegmentation;
  incomplete_students: Array<{
    user_id: string;
    name: string;
    email: string;
    rollNumber?: string; // Added roll number field
  }>;
}

export interface SubtopicAnalysis {
  subtopic_slug: string;
  subtopic_name: string;
  median_score: number;
  students_completed: number;
  high_performers: number;
  low_performers: number;
  difficulty_level: 'Easy' | 'Medium' | 'Hard';
}

export interface FilterOptions {
  years: number[];
  colleges: string[];
}

export interface StudentsResponse {
  students: Student[];
  total: number;
}

export interface User {
  username: string;
  email: string;
  role: string;
}