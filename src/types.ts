export interface Pillar { id: string; title: string; description: string; }
export interface Variation { id: string; title: string; focus: string; }
export interface ChartDataPoint { name: string; value: number; }
export interface RealWorldCase { title: string; scenario: string; analysis: string; }
export interface SolvedActivity { problem: string; steps: string[]; solution: string; }
export interface KeyPoint { title: string; explanation: string; }
export interface CourseModule { title: string; introduction: string; mainContent: string; realWorldCase?: RealWorldCase; solvedActivity?: SolvedActivity; keyPoints: KeyPoint[]; visualPrompt: string; chartData?: ChartDataPoint[]; }
export interface QuizQuestion { question: string; options: string[]; correctAnswerIndex: number; }
export interface PlanningSchedule { session: string; topic: string; activity: string; duration: string; }
export interface PlanningResource { title: string; url: string; type: 'video' | 'article' | 'book' | 'tool'; description: string; }
export interface CoursePlanning { totalDuration: string; targetAudience: string; objectives: string[]; prerequisites: string[]; schedule: PlanningSchedule[]; assignments: string[]; resources: PlanningResource[]; }
export interface DialogueLine { speaker: 'Ana' | 'Luis'; text: string; }
export interface CourseIntroduction { welcomeMessage: string; podcastScript?: DialogueLine[]; videoUrl?: string; }
export interface Course { title: string; description: string; colorTheme: 'blue' | 'indigo' | 'purple' | 'emerald' | 'rose' | 'amber'; introduction?: CourseIntroduction; modules: CourseModule[]; quiz: QuizQuestion[]; planning?: CoursePlanning; }
export interface SavedCourse { id: string; timestamp: number; originalTopic: string; course: Course; }
export type AppStep = 'topic' | 'pillars' | 'variations' | 'course';
export type UserIntent = 'teach' | 'learn';
export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';