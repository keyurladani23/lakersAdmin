import type { CardProps } from '@mui/material/Card';
import type { TimelineItemProps } from '@mui/lab/TimelineItem';

import moment from 'moment';
import { useState, useEffect } from 'react';

import { fetchEventListApi, getDashboardBookingApi } from 'src/api/dashboard';

import Card from '@mui/material/Card';
import Timeline from '@mui/lab/Timeline';
import TimelineDot from '@mui/lab/TimelineDot';
import { Box, Tab, Tabs } from '@mui/material';
import Typography from '@mui/material/Typography';
import TimelineContent from '@mui/lab/TimelineContent';
import TimelineSeparator from '@mui/lab/TimelineSeparator';
import TimelineConnector from '@mui/lab/TimelineConnector';
import TimelineItem, { timelineItemClasses } from '@mui/lab/TimelineItem';

import { fDate } from 'src/utils/format-time';

// ----------------------------------------------------------------------

type Props = CardProps & {
  title?: string;
  subheader?: string;
  // list: {
  //   id: string;
  //   type: string;
  //   title: string;
  //   time: string | number | null;
  // }[];
};

// export function AnalyticsOrderTimeline({ title, subheader, list, ...other }: Props) {
// eslint-disable-next-line unused-imports/no-unused-vars
export function AnalyticsOrderTimeline({ title, subheader, ...other }: Props) {
  const [activeTab, setActiveTab] = useState('event');
  const [bookingListData, setBookingListData] = useState([]);
  const [eventListData, setEventListData] = useState([]);

  const getDashboardBookingData = async () => {
    const response = await getDashboardBookingApi();
    setBookingListData(response?.data?.data?.rows);
  };

  const getEventData = async () => {
    const response = await fetchEventListApi();
    setEventListData(response?.data?.data?.rows);
  };
  useEffect(() => {
    getDashboardBookingData();
  }, []);

  useEffect(() => {
    getEventData();
  }, []);
  const handleTabChange = (_: any, newValue: string) => {
    setActiveTab(newValue);
  };

  const tabConfig: any = {
    event: {
      label: 'Event',
    },
    booking: {
      label: 'Booking',
    },
  };

  const timelineData = activeTab === 'booking' ? bookingListData : eventListData;

  return (
    <Card {...other} sx={{ p: 2 }}>
      {/* <CardHeader title={title} subheader={subheader} /> */}

      {/* Tab */}
      <Box sx={{ paddingBottom: 3 }}>
        <Tabs
          value={activeTab}
          onChange={handleTabChange}
          variant="fullWidth"
          textColor="primary"
          TabIndicatorProps={{ style: { display: 'none' } }}
          sx={{
            bgcolor: '#f7f8fa',
            borderRadius: '12px',
            minHeight: '40px',
            p: '4px',
          }}
        >
          {Object.entries(tabConfig).map(([key, { label }]: any) => (
            <Tab
              key={key}
              value={key}
              label={label}
              sx={{
                textTransform: 'none',
                fontWeight: 500,
                borderRadius: '10px',
                minHeight: '32px',
                bgcolor: activeTab === key ? 'common.white' : 'transparent',
                color: activeTab === key ? 'primary.main' : 'text.secondary',
                boxShadow: activeTab === key ? 2 : 0,
                // margin:activeTab===key ? 1 :'none',
                transition: '0.5s',
                padding: 2,
                margin: 0.5,
              }}
            />
          ))}
        </Tabs>
      </Box>

      <Timeline
        sx={{
          m: 0,
          // p: 3,
          [`& .${timelineItemClasses.root}:before`]: {
            flex: 0,
            padding: 0,
          },
          minHeight: 200,
        }}
      >
        <Typography sx={{ fontWeight: 500, textAlign: 'center' }}>
          {activeTab === 'event' ? 'This Month’s Upcoming Events' : 'Today’s Booking Schedule'}
        </Typography>
        {timelineData?.length > 0 ? (
          timelineData?.map((item: any, index: any) => (
            <Item
              key={item.id}
              item={item}
              lastItem={index === timelineData.length - 1}
              activeTab={activeTab}
            />
          ))
        ) : (
          <Typography
            sx={{
              height: '140px',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
            }}
            variant="h5"
          >
            No records found!
          </Typography>
        )}
      </Timeline>
    </Card>
  );
}

// ----------------------------------------------------------------------

type ItemProps = TimelineItemProps & {
  lastItem: boolean;
  // item: Props['list'][number];
  item: any;
  activeTab: string;
};

function Item({ item, lastItem, activeTab, ...other }: ItemProps) {
  let title: string = '';
  let start_time: any;
  let end_time: any;
  if (activeTab === 'event') {
    title = item?.title ?? 'No Event';
    start_time = item?.start_time ?? null;
    end_time = item?.end_time ?? null;
  } else if (activeTab === 'booking') {
    title = item?.order_items?.[0]?.amenities_slot?.amenity?.name ?? 'No Booking';
    start_time = item?.order_items?.[0]?.amenities_slot?.start_time ?? null;
    end_time = item?.order_items?.[0]?.amenities_slot?.end_time ?? null;
  }

  return (
    <TimelineItem {...other}>
      <TimelineSeparator>
        <TimelineDot
          color={
            (item.type === 'order1' && 'primary') ||
            (item.type === 'order2' && 'success') ||
            (item.type === 'order3' && 'info') ||
            (item.type === 'order4' && 'warning') ||
            'error'
          }
        />
        {lastItem ? null : <TimelineConnector />}
      </TimelineSeparator>

      <TimelineContent>
        <Typography variant="subtitle2">{title}</Typography>
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
          <Typography variant="caption" sx={{ color: 'text.disabled' }}>
            {item.start_date &&
              `Date: ${fDate(item.start_date)}${
                item.end_date && fDate(item.start_date) !== fDate(item.end_date)
                  ? ` to ${fDate(item.end_date)}`
                  : ''
              }`}
          </Typography>
          <Typography variant="caption" sx={{ color: 'text.disabled' }}>
            {`Time: ${moment(start_time, 'hh:mm:ss').format('hh:mm A')} to ${moment(end_time, 'hh:mm:ss').format('hh:mm A')}`}
          </Typography>
        </Box>
      </TimelineContent>
    </TimelineItem>
  );
}
