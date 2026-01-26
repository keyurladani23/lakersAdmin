import { lazy, Suspense, useEffect } from 'react';
import { Outlet, Navigate, useRoutes, useLocation } from 'react-router-dom';

import { varAlpha } from 'src/theme/styles';
import { AuthLayout } from 'src/layouts/auth';
import { DashboardLayout } from 'src/layouts/dashboard';

import Box from '@mui/material/Box';
import LinearProgress, { linearProgressClasses } from '@mui/material/LinearProgress';

import useTreeDataStore from 'src/hooks/use-zustand';

import { ResetPassword } from 'src/sections/auth/reset-password';

import { useRouter } from './hooks';

// ----------------------------------------------------------------------

export const HomePage = lazy(() => import('src/pages/home'));
export const ProductCategory = lazy(() => import('src/pages/product-category'));
export const Product = lazy(() => import('src/pages/product'));
export const BlogPage = lazy(() => import('src/pages/blog'));
export const UserPage = lazy(() => import('src/pages/admin'));
export const LocationPage = lazy(() => import('src/pages/location'));
export const TalukaPage = lazy(() => import('src/pages/taluka'));
export const VillagePage = lazy(() => import('src/pages/village'));
export const AmenitiesPage = lazy(() => import('src/pages/amenities'));
export const AmenitySlotsPage = lazy(() => import('src/pages/amenity-slots'));
export const EventPage = lazy(() => import('src/pages/event'));
export const SignInPage = lazy(() => import('src/pages/sign-in'));
export const ForgotPasswordPage = lazy(() => import('src/pages/forgot-password'));
export const OtpVerificationPage = lazy(() => import('src/pages/otp-verification'));
export const ProductsPage = lazy(() => import('src/pages/products'));
export const Page404 = lazy(() => import('src/pages/page-not-found'));
export const Page401 = lazy(() => import('src/pages/unauthorize-page'));
export const Advertisement = lazy(() => import('src/pages/advertisement'));
export const Members = lazy(() => import('src/pages/member'));
export const ProfilePage = lazy(() => import('src/pages/profile'));
export const MemberListPage = lazy(() => import('src/pages/member-list'));
export const CommitteePage = lazy(() => import('src/pages/committee'));
export const MemberRequestPage = lazy(() => import('src/pages/member-request'));
export const PrimaryMemberUpdatePage = lazy(() => import('src/pages/primary-member-update'));
export const RolePermission = lazy(() => import('src/pages/role-permission'));
export const Job = lazy(() => import('src/pages/job'));
export const News = lazy(() => import('src/pages/news'));
export const Story = lazy(() => import('src/pages/story'));
export const Matrimonial = lazy(() => import('src/pages/matrimonial'));
// export const News = lazy(() => import('src/pages/news'));
export const AboutUs = lazy(() => import('src/pages/about-us'));
export const Business = lazy(() => import('src/pages/business'));
export const JobSeeker = lazy(() => import('src/pages/job-seeker'));
export const SettingPage = lazy(() => import('src/pages/setting'));
export const JobRecruiter = lazy(() => import('src/pages/job-recruiter'));
export const JobSkill = lazy(() => import('src/pages/job-skill'));
export const JobType = lazy(() => import('src/pages/job-type'));
export const JobSector = lazy(() => import('src/pages/job-sector'));
export const EventBooking = lazy(() => import('src/pages/event-booking'));
export const EventAttendance = lazy(() => import('src/pages/event-attendance'));
export const QrTemplate = lazy(() => import('src/pages/qr-template'));

export const BookingPage = lazy(() => import('src/pages/booking'));
export const BusinessCategory = lazy(() => import('src/pages/business-category'));
export const Taluka = lazy(() => import('src/pages/taluka'));
export const BusinessSubcategory = lazy(() => import('src/pages/business-subcategory'));
export const Project = lazy(() => import('src/pages/project'));
export const Scheme = lazy(() => import('src/pages/scheme'));

// ----------------------------------------------------------------------

const renderFallback = (
  <Box display="flex" alignItems="center" justifyContent="center" flex="1 1 auto">
    <LinearProgress
      sx={{
        width: 1,
        maxWidth: 320,
        bgcolor: (theme) => varAlpha(theme.vars.palette.text.primaryChannel, 0.16),
        [`& .${linearProgressClasses.bar}`]: { bgcolor: 'text.primary' },
      }}
    />
  </Box>
);

export function Router() {
  const { token } = useTreeDataStore();
  const isAuthorized = token ?? '';
  const router = useRouter();
  const location = useLocation();
  const allow_path = ['/sign-in', '/forgot-password', '/otp-verification', '/reset-password'];

  useEffect(() => {
    if (isAuthorized) {
      // If logged in and on allowed path, redirect to dashboard
      if (allow_path.includes(location.pathname)) {
        router.push('/dashboard');
      }
    } else if (!allow_path.includes(location.pathname)) {
      // If not logged in and not on allowed path, redirect to sign-in
      router.push('/sign-in');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router, location.pathname]);

  return useRoutes([
    {
      path: '/',
      element: <Navigate to="sign-in" replace />,
    },
    isAuthorized
      ? {
          path: 'dashboard',
          element: (
            <DashboardLayout>
              <Suspense fallback={renderFallback}>
                <Outlet />
              </Suspense>
            </DashboardLayout>
          ),
          children: [
            { path: '', element: <HomePage />, index: true },
            { path: 'admin', element: <UserPage /> },
            { path: 'product/category', element: <ProductCategory /> },
            { path: 'product', element: <Product /> },
            { path: 'roles', element: <RolePermission /> },
            { path: 'member', element: <Members /> },
            { path: 'location', element: <LocationPage /> },
            { path: 'taluka', element: <TalukaPage /> },
            { path: 'village', element: <VillagePage /> },
            { path: 'business', element: <Business /> },
            { path: 'business-category', element: <BusinessCategory /> },
            { path: 'business-subcategory', element: <BusinessSubcategory /> },
            { path: 'matrimonial', element: <Matrimonial /> },
            { path: 'advertisement', element: <Advertisement /> },
            { path: 'booking', element: <BookingPage /> },
            { path: 'event', element: <EventPage /> },
            { path: 'event-booking', element: <EventBooking /> },
            { path: 'event-attendance', element: <EventAttendance /> },
            { path: 'qr-template', element: <QrTemplate /> },
            { path: 'about-us', element: <AboutUs /> },
            { path: 'job', element: <Job /> },
            { path: 'job-skill', element: <JobSkill /> },
            { path: 'job-type', element: <JobType /> },
            { path: 'job-sector', element: <JobSector /> },
            { path: 'job-sector', element: <JobRecruiter /> },
            // { path: 'job-recruiter', element: <JobRecruiter /> },
            // { path: 'job-seeker', element: <JobSeeker /> },
            { path: 'news', element: <News /> },
            { path: 'story', element: <Story /> },
            { path: 'committee', element: <CommitteePage /> },
            { path: 'member-request', element: <MemberRequestPage /> },
            { path: 'update/member/profile', element: <PrimaryMemberUpdatePage /> },
            { path: 'amenities', element: <AmenitiesPage /> },
            { path: 'amenities-slots', element: <AmenitySlotsPage /> },
            { path: 'profile', element: <ProfilePage /> },
            { path: 'setting', element: <SettingPage /> },
            { path: 'project', element: <Project /> },
            { path: 'scheme', element: <Scheme /> },
          ],
        }
      : {
          path: 'sign-in',
          element: (
            <AuthLayout>
              <SignInPage />
            </AuthLayout>
          ),
        },
    {
      path: 'forgot-password',
      element: (
        <AuthLayout>
          <ForgotPasswordPage />
        </AuthLayout>
      ),
    },
    {
      path: 'otp-verification',
      element: (
        <AuthLayout>
          <OtpVerificationPage />
        </AuthLayout>
      ),
    },
    {
      path: 'reset-password',
      element: (
        <AuthLayout>
          <ResetPassword />
        </AuthLayout>
      ),
    },
    {
      path: '/dashboard/member-list',
      element: <MemberListPage />,
    },
    {
      path: '404',
      element: <Page404 />,
    },
    {
      path: '401',
      element: <Page401 />,
    },
    {
      path: '*',
      element: <Page404 />,
    },
  ]);
}
