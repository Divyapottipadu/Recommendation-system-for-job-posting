export interface JobPosting {
  id: string;
  title: string;
  company: string;
  location: string;
  type: 'Full-time' | 'Part-time' | 'Contract' | 'Remote';
  skills: string[];
  description: string;
  salaryRange?: string;
  postedDate: string;
}

export interface UserProfile {
  name: string;
  title: string;
  skills: string[];
  experienceYears: number;
  preferences: string;
}

export interface Recommendation {
  jobId: string;
  matchScore: number;
  explanation: string;
  skillGap: string[];
}

export interface AIModel {
  name: string;
  displayName: string;
}
