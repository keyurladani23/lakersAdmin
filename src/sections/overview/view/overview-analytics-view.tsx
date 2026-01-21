import { useState, useEffect } from 'react';

import { DashboardContent } from 'src/layouts/dashboard';
import { fetchNewsListApi, getDashboardCountApi } from 'src/api/dashboard';

import Grid from '@mui/material/Unstable_Grid2';
// import Typography from '@mui/material/Typography';

import { Typography } from '@mui/material';

import { Iconify } from 'src/components/iconify';

import Project from './project/project';
import { AnalyticsNews } from '../analytics-news';
// import { AnalyticsTasks } from '../analytics-tasks';
import { AnalyticsOrderTimeline } from '../analytics-order-timeline';
import { AnalyticsWidgetSummary } from '../analytics-widget-summary';
// import { AnalyticsCurrentSubject } from '../analytics-current-subject';
// import { AnalyticsConversionRates } from '../analytics-conversion-rates';

// ----------------------------------------------------------------------

export function OverviewAnalyticsView() {
  const [dashboardCountData, setDashboardCountData] = useState<any>({});
  const [newsData, setNewsData] = useState([]);
  // const[bookingListData,setBookingListData]=useState([])

  const getDashboardCountData = async () => {
    const response = await getDashboardCountApi();
    setDashboardCountData(response?.data?.data);
  };

  const getNewData = async () => {
    const response: any = await fetchNewsListApi();
    setNewsData(response?.data?.data?.rows);
  };

  useEffect(() => {
    getDashboardCountData();
    getNewData();
  }, []);

  return (
    <DashboardContent maxWidth="xl">
      <Typography variant="h4" sx={{ mb: { xs: 3, md: 5 } }}>
        Hi, Welcome back 👋
      </Typography>

      <Grid container spacing={3}>
        <Grid xs={12} sm={6} md={3}>
          <AnalyticsWidgetSummary
            title="Primary Members"
            total={dashboardCountData?.members}
            icon={
              <Iconify
                icon="mdi:account"
                sx={{
                  width: 48,
                  height: 48,
                }}
              />
            }
          />
        </Grid>

        <Grid xs={12} sm={6} md={3}>
          <AnalyticsWidgetSummary
            title="Family Members"
            total={dashboardCountData?.familyMembers}
            color="info"
            icon={
              <Iconify
                icon="tdesign:member-filled"
                sx={{
                  width: 48,
                  height: 48,
                }}
              />
            }
          />
        </Grid>

        <Grid xs={12} sm={6} md={3}>
          <AnalyticsWidgetSummary
            title="Businesses"
            total={dashboardCountData?.business}
            color="secondary"
            icon={
              <Iconify
                icon="ic:round-business"
                sx={{
                  width: 48,
                  height: 48,
                }}
              />
            }
          />
        </Grid>

        <Grid xs={12} sm={6} md={3}>
          <AnalyticsWidgetSummary
            title="Matrimonials"
            total={dashboardCountData?.matrimonial}
            color="warning"
            icon={
              <Iconify
                icon="solar:heart-bold-duotone"
                sx={{
                  width: 48,
                  height: 48,
                }}
              />
            }
          />
        </Grid>

        {/* <Grid xs={12} sm={6} md={3}>
          <AnalyticsWidgetSummary
            title="Bookings"
            total={dashboardCountData?.bookings}
            color="error"
            icon={
              <Iconify
                icon="mdi:events"
                sx={{
                  width: 48,
                  height: 48,
                }}
              />
            }
          />
        </Grid> */}

        {/* <Grid xs={12} md={6} lg={4}>
          <AnalyticsCurrentVisits
            title="Current visits"
            chart={{
              series: [
                { label: 'America', value: 3500 },
                { label: 'Asia', value: 2500 },
                { label: 'Europe', value: 1500 },
                { label: 'Africa', value: 500 },
              ],
            }}
          />
        </Grid> */}

        {/* <Grid xs={12} md={6} lg={8}>
          <AnalyticsWebsiteVisits
            title="Website visits"
            subheader="(+43%) than last year"
            chart={{
              categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'],
              series: [
                { name: 'Team A', data: [43, 33, 22, 37, 67, 68, 37, 24, 55] },
                { name: 'Team B', data: [51, 70, 47, 67, 40, 37, 24, 70, 24] },
              ],
            }}
          />
        </Grid> */}

        <Grid xs={12}>
          <Project />
        </Grid>

        {/* <Grid xs={12} md={6} lg={8}>
          <AnalyticsConversionRates
            title="Conversion rates"
            subheader="(+43%) than last year"
            chart={{
              categories: ['Italy', 'Japan', 'China', 'Canada', 'France'],
              series: [
                { name: '2022', data: [44, 55, 41, 64, 22] },
                { name: '2023', data: [53, 32, 33, 52, 13] },
              ],
            }}
          />
        </Grid>

        <Grid xs={12} md={6} lg={4}>
          <AnalyticsCurrentSubject
            title="Current subject"
            chart={{
              categories: ['English', 'History', 'Physics', 'Geography', 'Chinese', 'Math'],
              series: [
                { name: 'Series 1', data: [80, 50, 30, 40, 100, 20] },
                { name: 'Series 2', data: [20, 30, 40, 80, 20, 80] },
                { name: 'Series 3', data: [44, 76, 78, 13, 43, 10] },
              ],
            }}
          />
        </Grid> */}

        {/* News */}
        <Grid xs={12} md={6} lg={8}>
          {/* _posts */}
          <AnalyticsNews title="Recent News" list={newsData.slice(0, 5)} />
        </Grid>

        {/* Event Booking */}

        <Grid xs={12} md={6} lg={4}>
          {/* _timeline */}
          {/* <AnalyticsOrderTimeline title="Order timeline" list={bookingListData} /> */}
          <AnalyticsOrderTimeline title="Order timeline" />
        </Grid>

        {/* <Grid xs={12} md={4} lg={4}>
          
          <AnalyticsTrafficBySite
            title="Traffic by site"
            list={[
              { value: 'facebook', label: 'Facebook', total: 323234 },
              { value: 'google', label: 'Google', total: 341212 },
              { value: 'linkedin', label: 'Linkedin', total: 411213 },
              { value: 'twitter', label: 'Twitter', total: 443232 },
            ]}
          />
        </Grid> */}

        {/* <Grid xs={12} md={6} lg={8}>
          <AnalyticsTasks title="Tasks" list={_tasks} />
        </Grid> */}
      </Grid>
    </DashboardContent>
  );
}
