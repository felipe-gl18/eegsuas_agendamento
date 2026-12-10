import { createBrowserRouter } from "react-router-dom";
import Solicitation from "../pages/solicitation/Solicitation";
import NotFound from "../pages/erros/NotFound";
import AuthLayout from "../layouts/AuthenticationLayout";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import { ForgotPassword } from "../pages/auth/ForgotPassword";
import { ProtectedRoute } from "./ProtectedRoute";
import ResetPassword from "../pages/auth/ResetPassword";
import DashboardLayout from "../layouts/DashboardLayout";
import TrainingTracks from "../pages/training-tracks/TrainingTracks";
import TrainingTrackDetails from "../pages/training-tracks/TrainingTrackDetails";
import Users from "../pages/users/Users";
import UserDetails from "../pages/users/UserDetails";
import Schedule from "../pages/schedule/Schedule";
import Solicitations from "../pages/solicitations/Solicitations";
import Unities from "../pages/unities/Unities";
import UnityDetails from "../pages/unities/UnityDetails";
import Universities from "../pages/universities/Universities";
import UniversityDetails from "../pages/universities/UniversitiesDetails";
import UniversityRegistration from "../pages/university-registration/UniversityRegistration";
import { AccountPage } from "../pages/account/Account";
import { Dashboard } from "../pages/dashboard/Dashboard";
import { RoleRoute } from "./RoleRoute";
import TalentBank from "../pages/talent-bank/TalentBank";

export const router = createBrowserRouter([
  {
    element: <Solicitation />,
    path: "/solicitation",
  },
  {
    path: "cadastro-universidade",
    element: <UniversityRegistration />,
  },
  {
    element: <AuthLayout />,
    children: [
      {
        path: "/login",
        element: <Login />,
      },
      {
        path: "/register",
        element: <Register />,
      },
      {
        path: "/forgot-password",
        element: <ForgotPassword />,
      },
      {
        path: "/reset-password",
        element: <ResetPassword />,
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <DashboardLayout />,
        children: [
          { path: "/dashboard", element: <Dashboard /> },
          { path: "/dashboard/training-tracks", element: <TrainingTracks /> },
          {
            path: "/dashboard/training-tracks/:id",
            element: <TrainingTrackDetails />,
          },
          { path: "/dashboard/users", element: <Users /> },
          { path: "/dashboard/users/:id", element: <UserDetails /> },
          { path: "/dashboard/schedule", element: <Schedule /> },
          { path: "/dashboard/solicitations", element: <Solicitations /> },
          { path: "/dashboard/account", element: <AccountPage /> },
          { path: "/dashboard/account", element: <AccountPage /> },
          { path: "/dashboard/talent-bank", element: <TalentBank /> },
          {
            element: <RoleRoute allow={["ADMIN"]} />, // SUPER_ADMIN passes automatically
            children: [
              { path: "/dashboard/unities", element: <Unities /> },
              { path: "/dashboard/unities/:id", element: <UnityDetails /> },
              { path: "/dashboard/universities", element: <Universities /> },
              {
                path: "/dashboard/universities/:id",
                element: <UniversityDetails />,
              },
            ],
          },
        ],
      },
    ],
  },
  {
    path: "*",
    element: <NotFound />,
  },
]);
