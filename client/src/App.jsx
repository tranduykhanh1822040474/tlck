import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import Layout from './components/Layout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Spinner from './components/Spinner.jsx';

import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import NotFound from './pages/NotFound.jsx';
import CourseList from './pages/CourseList.jsx';
import CourseDetail from './pages/CourseDetail.jsx';
import MyLearning from './pages/student/MyLearning.jsx';
import MyGrades from './pages/student/MyGrades.jsx';
import TeacherCourses from './pages/teacher/TeacherCourses.jsx';
import ManageCourse from './pages/teacher/ManageCourse.jsx';
import GradeAssignment from './pages/teacher/GradeAssignment.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import AdminUsers from './pages/admin/AdminUsers.jsx';
import AdminCourses from './pages/admin/AdminCourses.jsx';
import AdminCategories from './pages/admin/AdminCategories.jsx';

const HOME = { admin: '/admin', teacher: '/teacher/courses', student: '/my-learning' };

function Home() {
  const { user, loading } = useAuth();
  if (loading) return <Spinner full />;
  return <Navigate to={user ? HOME[user.role] : '/login'} replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/courses" element={<CourseList />} />
          <Route path="/courses/:id" element={<CourseDetail />} />

          <Route element={<ProtectedRoute roles={['student']} />}>
            <Route path="/my-learning" element={<MyLearning />} />
            <Route path="/my-grades" element={<MyGrades />} />
          </Route>

          <Route element={<ProtectedRoute roles={['teacher']} />}>
            <Route path="/teacher/courses" element={<TeacherCourses />} />
            <Route path="/teacher/courses/:id" element={<ManageCourse />} />
            <Route path="/teacher/assignments/:id" element={<GradeAssignment />} />
          </Route>

          <Route element={<ProtectedRoute roles={['admin']} />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<AdminUsers />} />
            <Route path="/admin/courses" element={<AdminCourses />} />
            <Route path="/admin/categories" element={<AdminCategories />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Route>
      </Route>
    </Routes>
  );
}
