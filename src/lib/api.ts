import { 
  AuthResponse, 
  LoginRequest, 
  FilterOptions, 
  OverviewStats, 
  StudentSegmentation, 
  TopicCard, 
  TopicReport,
  StudentsResponse 
} from '../types';

const API_BASE = 'https://aptitude-backend.learntube.ai';

class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

const getAuthHeaders = () => {
  const token = localStorage.getItem('auth_token');
  return {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  };
};

const handleResponse = async (response: Response) => {
  if (!response.ok) {
    const errorText = await response.text();
    throw new ApiError(response.status, errorText || 'Request failed');
  }
  return response.json();
};

export const api = {
  // Authentication
  login: async (credentials: LoginRequest): Promise<AuthResponse> => {
    const response = await fetch(`${API_BASE}/api/auth/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials)
    });
    return handleResponse(response);
  },

  // Filter options
  getFilterOptions: async (): Promise<FilterOptions> => {
    const response = await fetch(`${API_BASE}/api/filters/options`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  // Dashboard data
  getOverviewStats: async (year?: number, college?: string): Promise<OverviewStats> => {
    const params = new URLSearchParams();
    if (year) params.append('year', year.toString());
    if (college && college !== 'All') params.append('college', college);
    
    const response = await fetch(`${API_BASE}/api/dashboard/overview?${params}`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  getStudentSegmentation: async (year?: number, college?: string): Promise<StudentSegmentation> => {
    const params = new URLSearchParams();
    if (year) params.append('year', year.toString());
    if (college && college !== 'All') params.append('college', college);
    
    const response = await fetch(`${API_BASE}/api/dashboard/student-segmentation?${params}`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  getTopicCards: async (year?: number, college?: string): Promise<TopicCard[]> => {
    const params = new URLSearchParams();
    if (year) params.append('year', year.toString());
    if (college && college !== 'All') params.append('college', college);
    
    const response = await fetch(`${API_BASE}/api/dashboard/topic-cards?${params}`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  getTopicReport: async (topicSlug: string, year?: number, college?: string): Promise<TopicReport> => {
    const params = new URLSearchParams();
    if (year) params.append('year', year.toString());
    if (college && college !== 'All') params.append('college', college);
    
    const response = await fetch(`${API_BASE}/api/topic/${topicSlug}/report?${params}`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  getTopicSubtopics: async (topicSlug: string, year?: number, college?: string): Promise<SubtopicAnalysisType[]> => {
    const params = new URLSearchParams();
    if (year) params.append('year', year.toString());
    if (college && college !== 'All') params.append('college', college);
    
    const response = await fetch(`${API_BASE}/api/topic/${topicSlug}/subtopics?${params}`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  },

  getTopicStudents: async (topicSlug: string, year?: number, college?: string): Promise<Student[]> => {
    const params = new URLSearchParams();
    if (year) params.append('year', year.toString());
    if (college && college !== 'All') params.append('college', college);
    
    try {
      const response = await fetch(`${API_BASE}/api/topic/${topicSlug}/students?${params}`, {
        headers: getAuthHeaders()
      });
      const data = await handleResponse(response);
      return data.students || data || [];
    } catch (error) {
      console.error('Network error fetching students:', error);
      // Return empty array instead of throwing to prevent app crashes
      return [];
    }
  },

  getStudentsBySegment: async (
    segmentType: string, 
    year?: number, 
    college?: string, 
    topicSlug?: string
  ): Promise<StudentsResponse> => {
    const params = new URLSearchParams();
    if (year) params.append('year', year.toString());
    if (college && college !== 'All') params.append('college', college);
    if (topicSlug) params.append('topic_slug', topicSlug);
    
    const response = await fetch(`${API_BASE}/api/students/segment/${segmentType}?${params}`, {
      headers: getAuthHeaders()
    });
    return handleResponse(response);
  }
};