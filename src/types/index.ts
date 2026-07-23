export type UserRole = 'admin' | 'teacher' | 'student';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  avatar_url: string;
  bio: string;
  headline: string;
  is_active: boolean;
  created_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string;
  color: string;
  created_at: string;
}

export type CourseLevel = 'beginner' | 'intermediate' | 'advanced';
export type CourseStatus = 'draft' | 'pending' | 'published' | 'rejected' | 'hidden';

export interface Course {
  id: string;
  title: string;
  description: string;
  what_you_learn: string;
  requirements: string;
  teacher_id: string;
  category_id: string | null;
  thumbnail_url: string;
  preview_url: string;
  price: number;
  level: CourseLevel;
  status: CourseStatus;
  is_featured: boolean;
  language: string;
  duration_hours: number;
  created_at: string;
  updated_at: string;
  teacher?: Profile;
  category?: Category;
}

export interface Section {
  id: string;
  course_id: string;
  title: string;
  position: number;
  created_at: string;
  lectures?: Lecture[];
}

export interface Lecture {
  id: string;
  section_id: string;
  title: string;
  description: string;
  video_url: string;
  duration_minutes: number;
  content: string;
  resources: { name: string; url: string }[];
  is_preview: boolean;
  position: number;
  created_at: string;
}

export interface Enrollment {
  id: string;
  student_id: string;
  course_id: string;
  progress: number;
  completed: boolean;
  enrolled_at: string;
  completed_at: string | null;
  course?: Course;
}

export interface LectureProgress {
  id: string;
  student_id: string;
  lecture_id: string;
  is_completed: boolean;
  watched_seconds: number;
  updated_at: string;
}

export interface Assignment {
  id: string;
  course_id: string;
  section_id: string | null;
  title: string;
  instructions: string;
  max_score: number;
  deadline: string | null;
  attachments: { name: string; url: string }[];
  created_at: string;
}

export type SubmissionStatus = 'pending' | 'graded' | 'late';

export interface Submission {
  id: string;
  assignment_id: string;
  student_id: string;
  content: string;
  file_url: string;
  grade: number | null;
  feedback: string;
  status: SubmissionStatus;
  submitted_at: string;
  graded_at: string | null;
  student?: Profile;
  assignment?: Assignment;
}

export interface Quiz {
  id: string;
  course_id: string;
  section_id: string | null;
  title: string;
  description: string;
  time_limit_minutes: number;
  passing_score: number;
  attempt_limit: number;
  created_at: string;
}

export type QuestionType = 'multiple_choice' | 'true_false' | 'short_answer';

export interface Question {
  id: string;
  quiz_id: string;
  type: QuestionType;
  question: string;
  options: string[];
  correct_answer: string;
  explanation: string;
  points: number;
  position: number;
}

export interface QuizAttempt {
  id: string;
  quiz_id: string;
  student_id: string;
  answers: { question_id: string; answer: string }[];
  score: number;
  total_points: number;
  passed: boolean;
  started_at: string;
  completed_at: string | null;
}

export interface Review {
  id: string;
  course_id: string;
  student_id: string;
  rating: number;
  comment: string;
  created_at: string;
  student?: Profile;
}

export interface Certificate {
  id: string;
  course_id: string;
  student_id: string;
  certificate_number: string;
  issued_at: string;
  course?: Course;
}

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  link: string;
  created_at: string;
}
