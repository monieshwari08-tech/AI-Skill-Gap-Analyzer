export interface RoadmapDay {
  day: number;
  focus: string;
  task: string;
}

export interface Project {
  title: string;
  description: string;
  skillsGained: string[];
}

export interface AnalysisResult {
  matchScore: number;
  strongSkills: string[];
  missingSkills: string[];
  roadmap: RoadmapDay[];
  projects: Project[];
  careerTips: string[];
}

export interface StudyPlanDay {
  day: number;
  title: string;
  duration: string;
  activities: string[];
}

export interface StudyPlan {
  goal: string;
  weeklyHours: number;
  days: StudyPlanDay[];
}

export interface LearningResource {
  skill: string;
  title: string;
  type: string;
  provider: string;
  url: string;
  reason: string;
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  earned: boolean;
}
