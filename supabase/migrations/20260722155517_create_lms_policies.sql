/*
# LMS RLS Policies

Enables RLS on all LMS tables and creates owner-scoped CRUD policies.
- profiles: users see own profile; admins see all
- categories: all can read; admin-only write
- courses: published visible to all; teachers manage own; admins manage all
- sections/lectures: visible to enrolled students + course owner + admin
- enrollments: students see own; teachers see their course enrollments; admin all
- assignments: visible to enrolled students + course owner + admin
- submissions: students see own; teachers grade their course submissions; admin all
- quizzes/questions: visible to enrolled students + course owner + admin
- quiz_attempts: students see own; teachers see their course attempts; admin all
- reviews: public read; students write own
- certificates: students see own; teachers/admin see all
- notifications: users see own only
*/

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE lectures ENABLE ROW LEVEL SECURITY;
ALTER TABLE enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE lecture_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Helper: admin check
CREATE OR REPLACE FUNCTION is_admin()
RETURNS boolean AS $$
  SELECT EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin');
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ============ PROFILES ============
DROP POLICY IF EXISTS "profiles_select" ON profiles;
CREATE POLICY "profiles_select" ON profiles FOR SELECT
  TO authenticated USING (auth.uid() = id OR is_admin());

DROP POLICY IF EXISTS "profiles_insert" ON profiles;
CREATE POLICY "profiles_insert" ON profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_update" ON profiles;
CREATE POLICY "profiles_update" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = id OR is_admin())
  WITH CHECK (auth.uid() = id OR is_admin());

-- ============ CATEGORIES ============
DROP POLICY IF EXISTS "categories_select" ON categories;
CREATE POLICY "categories_select" ON categories FOR SELECT
  TO authenticated USING (true);

DROP POLICY IF EXISTS "categories_insert" ON categories;
CREATE POLICY "categories_insert" ON categories FOR INSERT
  TO authenticated WITH CHECK (is_admin());

DROP POLICY IF EXISTS "categories_update" ON categories;
CREATE POLICY "categories_update" ON categories FOR UPDATE
  TO authenticated USING (is_admin()) WITH CHECK (is_admin());

DROP POLICY IF EXISTS "categories_delete" ON categories;
CREATE POLICY "categories_delete" ON categories FOR DELETE
  TO authenticated USING (is_admin());

-- ============ COURSES ============
DROP POLICY IF EXISTS "courses_select" ON courses;
CREATE POLICY "courses_select" ON courses FOR SELECT
  TO authenticated USING (
    status = 'published' OR teacher_id = auth.uid() OR is_admin()
  );

DROP POLICY IF EXISTS "courses_insert" ON courses;
CREATE POLICY "courses_insert" ON courses FOR INSERT
  TO authenticated WITH CHECK (
    teacher_id = auth.uid() AND
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('teacher','admin'))
  );

DROP POLICY IF EXISTS "courses_update" ON courses;
CREATE POLICY "courses_update" ON courses FOR UPDATE
  TO authenticated USING (teacher_id = auth.uid() OR is_admin())
  WITH CHECK (teacher_id = auth.uid() OR is_admin());

DROP POLICY IF EXISTS "courses_delete" ON courses;
CREATE POLICY "courses_delete" ON courses FOR DELETE
  TO authenticated USING (teacher_id = auth.uid() OR is_admin());

-- ============ SECTIONS ============
DROP POLICY IF EXISTS "sections_select" ON sections;
CREATE POLICY "sections_select" ON sections FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM courses WHERE id = course_id AND (status = 'published' OR teacher_id = auth.uid())) OR
    EXISTS (SELECT 1 FROM enrollments WHERE course_id = sections.course_id AND student_id = auth.uid()) OR
    is_admin()
  );

DROP POLICY IF EXISTS "sections_insert" ON sections;
CREATE POLICY "sections_insert" ON sections FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM courses WHERE id = course_id AND (teacher_id = auth.uid() OR is_admin()))
  );

DROP POLICY IF EXISTS "sections_update" ON sections;
CREATE POLICY "sections_update" ON sections FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM courses WHERE id = course_id AND (teacher_id = auth.uid() OR is_admin()))
  );

DROP POLICY IF EXISTS "sections_delete" ON sections;
CREATE POLICY "sections_delete" ON sections FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM courses WHERE id = course_id AND (teacher_id = auth.uid() OR is_admin()))
  );

-- ============ LECTURES ============
DROP POLICY IF EXISTS "lectures_select" ON lectures;
CREATE POLICY "lectures_select" ON lectures FOR SELECT
  TO authenticated USING (
    is_preview = true OR
    EXISTS (SELECT 1 FROM sections s JOIN courses c ON c.id = s.course_id WHERE s.id = section_id AND (c.status = 'published' OR c.teacher_id = auth.uid())) OR
    EXISTS (SELECT 1 FROM enrollments e JOIN sections s ON s.id = section_id WHERE e.course_id = s.course_id AND e.student_id = auth.uid()) OR
    is_admin()
  );

DROP POLICY IF EXISTS "lectures_insert" ON lectures;
CREATE POLICY "lectures_insert" ON lectures FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM sections s JOIN courses c ON c.id = s.course_id WHERE s.id = section_id AND (c.teacher_id = auth.uid() OR is_admin()))
  );

DROP POLICY IF EXISTS "lectures_update" ON lectures;
CREATE POLICY "lectures_update" ON lectures FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM sections s JOIN courses c ON c.id = s.course_id WHERE s.id = section_id AND (c.teacher_id = auth.uid() OR is_admin()))
  );

DROP POLICY IF EXISTS "lectures_delete" ON lectures;
CREATE POLICY "lectures_delete" ON lectures FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM sections s JOIN courses c ON c.id = s.course_id WHERE s.id = section_id AND (c.teacher_id = auth.uid() OR is_admin()))
  );

-- ============ ENROLLMENTS ============
DROP POLICY IF EXISTS "enrollments_select" ON enrollments;
CREATE POLICY "enrollments_select" ON enrollments FOR SELECT
  TO authenticated USING (
    student_id = auth.uid() OR
    EXISTS (SELECT 1 FROM courses c WHERE c.id = course_id AND c.teacher_id = auth.uid()) OR
    is_admin()
  );

DROP POLICY IF EXISTS "enrollments_insert" ON enrollments;
CREATE POLICY "enrollments_insert" ON enrollments FOR INSERT
  TO authenticated WITH CHECK (student_id = auth.uid());

DROP POLICY IF EXISTS "enrollments_update" ON enrollments;
CREATE POLICY "enrollments_update" ON enrollments FOR UPDATE
  TO authenticated USING (student_id = auth.uid() OR is_admin())
  WITH CHECK (student_id = auth.uid() OR is_admin());

DROP POLICY IF EXISTS "enrollments_delete" ON enrollments;
CREATE POLICY "enrollments_delete" ON enrollments FOR DELETE
  TO authenticated USING (student_id = auth.uid() OR is_admin());

-- ============ LECTURE PROGRESS ============
DROP POLICY IF EXISTS "lecture_progress_select" ON lecture_progress;
CREATE POLICY "lecture_progress_select" ON lecture_progress FOR SELECT
  TO authenticated USING (student_id = auth.uid() OR is_admin());

DROP POLICY IF EXISTS "lecture_progress_insert" ON lecture_progress;
CREATE POLICY "lecture_progress_insert" ON lecture_progress FOR INSERT
  TO authenticated WITH CHECK (student_id = auth.uid());

DROP POLICY IF EXISTS "lecture_progress_update" ON lecture_progress;
CREATE POLICY "lecture_progress_update" ON lecture_progress FOR UPDATE
  TO authenticated USING (student_id = auth.uid())
  WITH CHECK (student_id = auth.uid());

DROP POLICY IF EXISTS "lecture_progress_delete" ON lecture_progress;
CREATE POLICY "lecture_progress_delete" ON lecture_progress FOR DELETE
  TO authenticated USING (student_id = auth.uid());

-- ============ ASSIGNMENTS ============
DROP POLICY IF EXISTS "assignments_select" ON assignments;
CREATE POLICY "assignments_select" ON assignments FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM courses c WHERE c.id = course_id AND (c.status = 'published' OR c.teacher_id = auth.uid())) OR
    EXISTS (SELECT 1 FROM enrollments WHERE course_id = assignments.course_id AND student_id = auth.uid()) OR
    is_admin()
  );

DROP POLICY IF EXISTS "assignments_insert" ON assignments;
CREATE POLICY "assignments_insert" ON assignments FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM courses WHERE id = course_id AND (teacher_id = auth.uid() OR is_admin()))
  );

DROP POLICY IF EXISTS "assignments_update" ON assignments;
CREATE POLICY "assignments_update" ON assignments FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM courses WHERE id = course_id AND (teacher_id = auth.uid() OR is_admin()))
  );

DROP POLICY IF EXISTS "assignments_delete" ON assignments;
CREATE POLICY "assignments_delete" ON assignments FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM courses WHERE id = course_id AND (teacher_id = auth.uid() OR is_admin()))
  );

-- ============ SUBMISSIONS ============
DROP POLICY IF EXISTS "submissions_select" ON submissions;
CREATE POLICY "submissions_select" ON submissions FOR SELECT
  TO authenticated USING (
    student_id = auth.uid() OR
    EXISTS (SELECT 1 FROM assignments a JOIN courses c ON c.id = a.course_id WHERE a.id = assignment_id AND c.teacher_id = auth.uid()) OR
    is_admin()
  );

DROP POLICY IF EXISTS "submissions_insert" ON submissions;
CREATE POLICY "submissions_insert" ON submissions FOR INSERT
  TO authenticated WITH CHECK (student_id = auth.uid());

DROP POLICY IF EXISTS "submissions_update" ON submissions;
CREATE POLICY "submissions_update" ON submissions FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM assignments a JOIN courses c ON c.id = a.course_id WHERE a.id = assignment_id AND c.teacher_id = auth.uid()) OR
    is_admin()
  )
  WITH CHECK (
    EXISTS (SELECT 1 FROM assignments a JOIN courses c ON c.id = a.course_id WHERE a.id = assignment_id AND c.teacher_id = auth.uid()) OR
    is_admin()
  );

DROP POLICY IF EXISTS "submissions_delete" ON submissions;
CREATE POLICY "submissions_delete" ON submissions FOR DELETE
  TO authenticated USING (student_id = auth.uid() OR is_admin());

-- ============ QUIZZES ============
DROP POLICY IF EXISTS "quizzes_select" ON quizzes;
CREATE POLICY "quizzes_select" ON quizzes FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM courses c WHERE c.id = course_id AND (c.status = 'published' OR c.teacher_id = auth.uid())) OR
    EXISTS (SELECT 1 FROM enrollments WHERE course_id = quizzes.course_id AND student_id = auth.uid()) OR
    is_admin()
  );

DROP POLICY IF EXISTS "quizzes_insert" ON quizzes;
CREATE POLICY "quizzes_insert" ON quizzes FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM courses WHERE id = course_id AND (teacher_id = auth.uid() OR is_admin()))
  );

DROP POLICY IF EXISTS "quizzes_update" ON quizzes;
CREATE POLICY "quizzes_update" ON quizzes FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM courses WHERE id = course_id AND (teacher_id = auth.uid() OR is_admin()))
  );

DROP POLICY IF EXISTS "quizzes_delete" ON quizzes;
CREATE POLICY "quizzes_delete" ON quizzes FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM courses WHERE id = course_id AND (teacher_id = auth.uid() OR is_admin()))
  );

-- ============ QUESTIONS ============
DROP POLICY IF EXISTS "questions_select" ON questions;
CREATE POLICY "questions_select" ON questions FOR SELECT
  TO authenticated USING (
    EXISTS (SELECT 1 FROM quizzes q JOIN courses c ON c.id = q.course_id WHERE q.id = quiz_id AND (c.teacher_id = auth.uid() OR is_admin())) OR
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'student')
  );

DROP POLICY IF EXISTS "questions_insert" ON questions;
CREATE POLICY "questions_insert" ON questions FOR INSERT
  TO authenticated WITH CHECK (
    EXISTS (SELECT 1 FROM quizzes q JOIN courses c ON c.id = q.course_id WHERE q.id = quiz_id AND (c.teacher_id = auth.uid() OR is_admin()))
  );

DROP POLICY IF EXISTS "questions_update" ON questions;
CREATE POLICY "questions_update" ON questions FOR UPDATE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM quizzes q JOIN courses c ON c.id = q.course_id WHERE q.id = quiz_id AND (c.teacher_id = auth.uid() OR is_admin()))
  );

DROP POLICY IF EXISTS "questions_delete" ON questions;
CREATE POLICY "questions_delete" ON questions FOR DELETE
  TO authenticated USING (
    EXISTS (SELECT 1 FROM quizzes q JOIN courses c ON c.id = q.course_id WHERE q.id = quiz_id AND (c.teacher_id = auth.uid() OR is_admin()))
  );

-- ============ QUIZ ATTEMPTS ============
DROP POLICY IF EXISTS "quiz_attempts_select" ON quiz_attempts;
CREATE POLICY "quiz_attempts_select" ON quiz_attempts FOR SELECT
  TO authenticated USING (
    student_id = auth.uid() OR
    EXISTS (SELECT 1 FROM quizzes q JOIN courses c ON c.id = q.course_id WHERE q.id = quiz_id AND c.teacher_id = auth.uid()) OR
    is_admin()
  );

DROP POLICY IF EXISTS "quiz_attempts_insert" ON quiz_attempts;
CREATE POLICY "quiz_attempts_insert" ON quiz_attempts FOR INSERT
  TO authenticated WITH CHECK (student_id = auth.uid());

DROP POLICY IF EXISTS "quiz_attempts_update" ON quiz_attempts;
CREATE POLICY "quiz_attempts_update" ON quiz_attempts FOR UPDATE
  TO authenticated USING (student_id = auth.uid())
  WITH CHECK (student_id = auth.uid());

DROP POLICY IF EXISTS "quiz_attempts_delete" ON quiz_attempts;
CREATE POLICY "quiz_attempts_delete" ON quiz_attempts FOR DELETE
  TO authenticated USING (student_id = auth.uid() OR is_admin());

-- ============ REVIEWS ============
DROP POLICY IF EXISTS "reviews_select" ON reviews;
CREATE POLICY "reviews_select" ON reviews FOR SELECT
  TO authenticated USING (true);

DROP POLICY IF EXISTS "reviews_insert" ON reviews;
CREATE POLICY "reviews_insert" ON reviews FOR INSERT
  TO authenticated WITH CHECK (student_id = auth.uid());

DROP POLICY IF EXISTS "reviews_update" ON reviews;
CREATE POLICY "reviews_update" ON reviews FOR UPDATE
  TO authenticated USING (student_id = auth.uid())
  WITH CHECK (student_id = auth.uid());

DROP POLICY IF EXISTS "reviews_delete" ON reviews;
CREATE POLICY "reviews_delete" ON reviews FOR DELETE
  TO authenticated USING (student_id = auth.uid());

-- ============ CERTIFICATES ============
DROP POLICY IF EXISTS "certificates_select" ON certificates;
CREATE POLICY "certificates_select" ON certificates FOR SELECT
  TO authenticated USING (
    student_id = auth.uid() OR
    EXISTS (SELECT 1 FROM courses c WHERE c.id = course_id AND c.teacher_id = auth.uid()) OR
    is_admin()
  );

DROP POLICY IF EXISTS "certificates_insert" ON certificates;
CREATE POLICY "certificates_insert" ON certificates FOR INSERT
  TO authenticated WITH CHECK (student_id = auth.uid());

DROP POLICY IF EXISTS "certificates_delete" ON certificates;
CREATE POLICY "certificates_delete" ON certificates FOR DELETE
  TO authenticated USING (student_id = auth.uid() OR is_admin());

-- ============ NOTIFICATIONS ============
DROP POLICY IF EXISTS "notifications_select" ON notifications;
CREATE POLICY "notifications_select" ON notifications FOR SELECT
  TO authenticated USING (user_id = auth.uid());

DROP POLICY IF EXISTS "notifications_insert" ON notifications;
CREATE POLICY "notifications_insert" ON notifications FOR INSERT
  TO authenticated WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "notifications_update" ON notifications;
CREATE POLICY "notifications_update" ON notifications FOR UPDATE
  TO authenticated USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "notifications_delete" ON notifications;
CREATE POLICY "notifications_delete" ON notifications FOR DELETE
  TO authenticated USING (user_id = auth.uid());
