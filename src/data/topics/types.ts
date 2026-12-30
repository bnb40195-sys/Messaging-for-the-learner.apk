export type TopicCycleId = 'middle' | 'secondary';

export type ExamYear = '2021' | '2022' | '2023' | '2024' | '2025' | '2026';

export const EXAM_YEARS: ExamYear[] = ['2026', '2025', '2024', '2023', '2022', '2021'];

export interface TopicQuizQuestion {
  id: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  examYear?: ExamYear;
  imageUrl?: string;
}

export interface StudyTopicItem {
  id: string;
  title: string;
  summary: string;
  prompt: string;
  solution: string;
  difficulty: 'أساسي' | 'متوسط' | 'تطبيقي';
  examYear?: ExamYear;
  imageUrl?: string;
  buttonLabel?: string;
  buttonUrl?: string;
}

export interface SubjectTopicsBank {
  id: string;
  name: string;
  color: string;
  description: string;
  topics: StudyTopicItem[];
  questions: TopicQuizQuestion[];
}

export interface LevelProfileOption {
  id: string;
  cycle: TopicCycleId;
  yearCode: '1am' | '2am' | '3am' | '4am' | '1as' | '2as' | '3as';
  streamCode?:
    | 'sci'
    | 'lit'
    | 'math'
    | 'gest'
    | 'philo'
    | 'tech_civil'
    | 'tech_process'
    | 'tech_mech'
    | 'tech_elec'
    | 'lang_es'
    | 'lang_de'
    | 'lang_it'
    | 'art_plastic'
    | 'art_music'
    | 'art_theater'
    | 'art_audio';
  label: string;
  shortLabel: string;
  groupLabel: string;
  badgeText: string;
  accent: string;
}
