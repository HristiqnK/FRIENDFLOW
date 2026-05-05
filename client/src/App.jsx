import { Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/layout/Navbar";
import ProtectedRoute from "./components/layout/ProtectedRoute";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import EventDetailPage from "./pages/EventDetailPage";
import CreateEventPage from "./pages/CreateEventPage";
import ProfilePage from "./pages/ProfilePage";
import JoinInvitePage from "./pages/JoinInvitePage";
import MyEventsPage from "./pages/MyEventsPage";
import InvitedEventsPage from "./pages/InvitedEventsPage";
import FriendsPage from "./pages/FriendsPage";
import NotificationsPage from "./pages/NotificationsPage";

function ProtectedLayout({ children }) {
  return (
    <>
      <Navbar />
      <ProtectedRoute>{children}</ProtectedRoute>
    </>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        path="/join/:inviteToken"
        element={
          <ProtectedLayout>
            <JoinInvitePage />
          </ProtectedLayout>
        }
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedLayout>
            <DashboardPage />
          </ProtectedLayout>
        }
      />
      <Route
        path="/my-events"
        element={
          <ProtectedLayout>
            <MyEventsPage />
          </ProtectedLayout>
        }
      />
      <Route
        path="/invited-events"
        element={
          <ProtectedLayout>
            <InvitedEventsPage />
          </ProtectedLayout>
        }
      />
      <Route
        path="/friends"
        element={
          <ProtectedLayout>
            <FriendsPage />
          </ProtectedLayout>
        }
      />
      <Route
        path="/notifications"
        element={
          <ProtectedLayout>
            <NotificationsPage />
          </ProtectedLayout>
        }
      />
      <Route
        path="/events/new"
        element={
          <ProtectedLayout>
            <CreateEventPage />
          </ProtectedLayout>
        }
      />
      <Route
        path="/events/:id"
        element={
          <ProtectedLayout>
            <EventDetailPage />
          </ProtectedLayout>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedLayout>
            <ProfilePage />
          </ProtectedLayout>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
