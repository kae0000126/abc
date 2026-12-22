export type UserRole = 'student' | 'teacher';

export interface User {
  id: string;
  username: string;
  name: string;
  email?: string;
  role: UserRole;
  grade: string;
  avatar: string;
  createdAt: string;
  testScores: Record<string, TopicScore>;
}


export interface VideoTutorial {
  id: string;
  title: string;
  channel: string;
  youtubeId: string;
  description: string;
  duration?: string;
  tag?: string;
}

export interface UploadedVideoClip {
  id: string;
  title: string;
  topicId: string;
  description: string;
  uploaderName: string;
  tag: string;
  sourceType: 'file' | 'youtube' | 'url';
  videoUrl: string;
  youtubeId?: string;
  fileName?: string;
  fileSize?: number;
  mimeType?: string;
  duration?: string;
  createdAt: string;
}

export interface TopicScore {
  preTestScore?: number;
  preTestTotal?: number;
  preTestDate?: string;
  postTestScore?: number;
  postTestTotal?: number;
  postTestDate?: string;
  completed?: boolean;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  hint?: string;
}

export interface IllustrationLessonConnection {
  visualElement: string;
  mathFormula: string;
  lessonSectionRef: string;
  vocationalApplication: string;
}

export interface SectionVisualDiagram {
  type: 'formula-breakdown' | 'process-flow' | 'vocational-case' | 'comparison';
  title: string;
  formulaHighlight?: string;
  components?: {
    symbol: string;
    meaning: string;
    role: string;
    color?: string;
  }[];
  steps?: {
    step: number;
    title: string;
    action: string;
    formula: string;
  }[];
  vocationalCase?: {
    field: string;
    scenario: string;
    calculation: string;
    result: string;
  };
  mistakeAlert?: string;
}

export interface LessonSection {
  title: string;
  content: string[];
  formula?: string;
  visualDiagram?: SectionVisualDiagram;
  examples?: {
    problem: string;
    steps: string[];
    answer: string;
    visualStepByStep?: {
      step: number;
      title: string;
      math: string;
      note: string;
    }[];
  }[];
  tips?: string[];
}

export interface AcademicDefinition {
  id: string;
  label: string; // e.g. "บทนิยาม 1.1", "ทฤษฎีบท 1.2"
  statement: string;
  mathematicalConditions: string;
  properties?: string[];
}

export interface AcademicGlossaryItem {
  termTh: string;
  termEn: string;
  definition: string;
  appliedContext: string;
}

export interface AcademicUnitProfile {
  courseCode: string;
  unitCode: string;
  creditHours: string; // e.g. "6 คาบ (ทฤษฎี 6 ชม.)"
  curriculumStandard: string; // มาตรฐานการเรียนรู้ สอศ.
  unitCompetency: string; // สมรรถนะประจำหน่วย
  learningObjectivesKPA: {
    knowledge: string[]; // K: ด้านความรู้
    practice: string[]; // P: ด้านทักษะและกระบวนการ
    attitude: string[]; // A: ด้านคุณธรรม จริยธรรม และคุณลักษณะที่พึงประสงค์
  };
  formalDefinitions: AcademicDefinition[];
  bilingualGlossary: AcademicGlossaryItem[];
  references: {
    citation: string;
    sourceType: 'สอศ.' | 'สสวท.' | 'ตำราวิชาการสากล' | 'มาตรฐานวิชาชีพ';
  }[];
}

export interface Topic {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  description: string;
  color: {
    primary: string;
    bg: string;
    border: string;
    badge: string;
    text: string;
  };
  icon: string;
  illustration?: string;
  illustrationCaption?: string;
  illustrationConnections?: IllustrationLessonConnection[];
  academicProfile?: AcademicUnitProfile;
  sections: LessonSection[];
  videos?: VideoTutorial[];
  preTest: QuizQuestion[];
  postTest: QuizQuestion[];
  toolType: 'linear-eq' | 'system-eq' | 'ratio' | 'percent' | 'variation' | 'stats-basic' | 'stats-measures';
}

export interface NarrationTrack {
  id: string;
  topicId: string;
  title: string;
  speaker: string;
  speakerRole: string;
  duration: string;
  description: string;
  script: string;
  keyPoints: string[];
  tags: string[];
}
