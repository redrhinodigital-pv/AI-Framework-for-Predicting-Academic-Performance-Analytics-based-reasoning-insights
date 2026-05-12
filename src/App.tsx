import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { StudentDataProvider } from "@/contexts/StudentDataContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Profile from "./pages/Profile";
import AdminDashboard from "./pages/dashboard/AdminDashboard";
import FacultyDashboard from "./pages/dashboard/FacultyDashboard";
import StudentDashboard from "./pages/dashboard/StudentDashboard";
import Students from "./pages/Students";
import UploadData from "./pages/UploadData";
import Analytics from "./pages/Analytics";
import AtRiskStudents from "./pages/AtRiskStudents";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <StudentDataProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Navigate to="/login" replace />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              
              <Route path="/profile" element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              } />
              
              <Route path="/dashboard/admin" element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              } />
              <Route path="/dashboard/faculty" element={
                <ProtectedRoute allowedRoles={['admin', 'faculty']}>
                  <FacultyDashboard />
                </ProtectedRoute>
              } />
              <Route path="/dashboard/student" element={
                <ProtectedRoute allowedRoles={['admin', 'faculty', 'student']}>
                  <StudentDashboard />
                </ProtectedRoute>
              } />
              <Route path="/my-performance" element={
                <ProtectedRoute allowedRoles={['student']}>
                  <StudentDashboard />
                </ProtectedRoute>
              } />
              
              <Route path="/students" element={
                <ProtectedRoute allowedRoles={['admin', 'faculty']}>
                  <Students />
                </ProtectedRoute>
              } />
              <Route path="/upload" element={
                <ProtectedRoute allowedRoles={['admin', 'faculty']}>
                  <UploadData />
                </ProtectedRoute>
              } />
              <Route path="/analytics" element={
                <ProtectedRoute allowedRoles={['admin', 'faculty']}>
                  <Analytics />
                </ProtectedRoute>
              } />
              <Route path="/at-risk" element={
                <ProtectedRoute allowedRoles={['admin', 'faculty']}>
                  <AtRiskStudents />
                </ProtectedRoute>
              } />
              
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </StudentDataProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
