import { MODULE_NAME } from 'src/utils/constants';

import { Iconify } from 'src/components/iconify';
import { SvgColor } from 'src/components/svg-color';

// ----------------------------------------------------------------------

const icon = (name: string) => (
  <SvgColor width="100%" height="100%" src={`/assets/icons/navbar/${name}.svg`} />
);

export const navData = [
  {
    title: 'Dashboard',
    path: '/dashboard',
    icon: icon('ic-analytics'),
    allow: true,
  },
  {
    title: MODULE_NAME.ADMIN,
    path: '/dashboard/admin',
    icon: <Iconify icon="mdi:user-add" />,
    // module: MODULE_NAME.ADMIN,
    allow: true,
  },
   {
    title: MODULE_NAME.PRODUCT_CATEGORY,
    path: '/dashboard/product/category',
    icon: <Iconify icon="solar:tag-linear" />,
    // module: MODULE_NAME.ADMIN,
    allow: true,
  },
  {
    title: MODULE_NAME.PRODUCT,
    path: '/dashboard/product',
    icon: <Iconify icon="mdi:package-variant-closed" />,
    // module: MODULE_NAME.ROLE,
    allow: true,
  },
  {
    title: MODULE_NAME.PRODUCT_VARIANT,
    path: '/dashboard/product/variant',
    icon: <Iconify icon="mdi:layers-outline" />,
    // module: MODULE_NAME.MEMBER,
    allow: true,
  },
  {
    title: MODULE_NAME.LOCATION,
    path: '/dashboard/district',
    icon: <Iconify icon="mdi:location" />,
    // module: MODULE_NAME.LOCATION,
    allow: true,
    children: [
      {
        title: 'Districts',
        path: '/dashboard/location',
        // module: MODULE_NAME.LOCATION,
        allow: true,
      },
      {
        title: 'Talukas',
        path: '/dashboard/taluka',
        // module: MODULE_NAME.LOCATION,
        allow: true,
      },
      {
        title: 'Villages',
        path: '/dashboard/village',
        // module: MODULE_NAME.LOCATION,
        allow: true,
      },
    ],
  },
  {
    title: MODULE_NAME.BUSINESS,
    path: '/dashboard/business',
    icon: <Iconify icon="ic:round-business" />,
    // module: MODULE_NAME.BUSINESS,
    allow: true,
    children: [
      {
        title: 'Business List',
        path: '/dashboard/business',
        // module: MODULE_NAME.BUSINESS,
        allow: true,
      },
      {
        title: 'Business Category',
        path: '/dashboard/business-category',
        // module: MODULE_NAME.BUSINESS_CATEGORIES,
        allow: true,
      },
      {
        title: 'Business Subcategory',
        path: '/dashboard/business-subcategory',
        // module: MODULE_NAME.BUSINESS_SUB_CATEGORIES,
        allow: true,
      },
    ],
  },
  {
    title: MODULE_NAME.MATRIMONIALS,
    path: '/dashboard/matrimonial',
    icon: <Iconify icon="solar:heart-bold-duotone" />,
    // module: MODULE_NAME.MATRIMONIALS,
    allow: true,
  },
  {
    title: MODULE_NAME.ADVERTISEMENTS,
    path: '/dashboard/advertisement',
    icon: <Iconify icon="mdi:loudspeaker" />,
    // module: MODULE_NAME.ADVERTISEMENTS,
    allow: true,
  },
  {
    // title: MODULE_NAME.AMENITIES,
    title: 'Amenity',
    path: '/dashboard/booking',
    icon: <Iconify icon="mdi:events" />,
    // module: MODULE_NAME.BOOKING,
    allow: true,
    children: [
      {
        // title: MODULE_NAME.AMENITIES,
        title: 'Amenity List',
        path: '/dashboard/amenities',
        // module: MODULE_NAME.AMENITIES,
        allow: true,
      },
      {
        title: MODULE_NAME.AMENITY_SLOTS,
        path: '/dashboard/amenities-slots',
        // module: MODULE_NAME.AMENITY_SLOTS,
        allow: true,
      },
      {
        title: 'Booking List',
        path: '/dashboard/booking',
        // module: MODULE_NAME.BOOKING,
        allow: true,
      },
    ],
  },
  {
    title: MODULE_NAME.EVENTS,
    path: '/dashboard/event',
    icon: <Iconify icon="mdi:event" />,
    // module: MODULE_NAME.EVENTS,
    allow: true,
    children: [
      {
        title: 'Event List',
        path: '/dashboard/event',
        // module: MODULE_NAME.EVENTS,
        allow: true,
      },
      {
        title: 'Event Booking',
        path: '/dashboard/event-booking',
        module: 'Event Booking',
        allow: true,
      },
      {
        title: 'Event Attendance',
        path: '/dashboard/event-attendance',
        module: 'Event Attendances',
        allow: true,
      },
      {
        title: 'QR Template',
        path: '/dashboard/qr-template',
        module: MODULE_NAME.QR_TEMPLATE,
        allow: true,
      },
    ],
  },
  // {
  //   title: MODULE_NAME.JOBS,
  //   path: '/dashboard/job',
  //   icon: <Iconify icon="hugeicons:new-job" />,
  //   module: MODULE_NAME.JOBS,
  //   allow: true,
  //   children: [
  //     {
  //       title: 'Job Skill',
  //       path: '/dashboard/job-skill',
  //       module: MODULE_NAME.JOB_SKILL,
  //       allow: true,
  //     },
  //     {
  //       title: 'Job Type',
  //       path: '/dashboard/job-type',
  //       module: MODULE_NAME.JOB_TYPE,
  //       allow: true,
  //     },
  //     {
  //       title: 'Job Sector',
  //       path: '/dashboard/job-sector',
  //       module: MODULE_NAME.JOB_SECTOR,
  //       allow: true,
  //     },
  //     {
  //       title: 'Job Recruiter',
  //       path: '/dashboard/job-recruiter',
  //       module: 'Job Recruiter',
  //       allow: true,
  //     },
  //     {
  //       title: 'Job Seeker',
  //       path: '/dashboard/job-seeker',
  //       module: 'Job Seeker',
  //       allow: true,
  //     },
  //   ],
  // },
  {
    title: MODULE_NAME.JOBS,
    path: '/dashboard/job',
    icon: <Iconify icon="hugeicons:new-job" />,
    module: MODULE_NAME.JOBS,
    allow: true,
  },
  {
    title: MODULE_NAME.NEWS,
    path: '/dashboard/news',
    icon: <Iconify icon="material-symbols:news" />,
    module: MODULE_NAME.NEWS,
    allow: true,
  },
  {
    title: MODULE_NAME.STORIES,
    path: '/dashboard/story',
    icon: <Iconify icon="material-symbols:upload-file" />,
    module: MODULE_NAME.STORIES,
    allow: true,
  },
  {
    title: MODULE_NAME.COMMITTEE,
    path: '/dashboard/committee',
    icon: <Iconify icon="tdesign:member-filled" />,
    module: MODULE_NAME.COMMITTEE,
    allow: true,
  },
  {
    title: MODULE_NAME.MEMBER_REQUEST,
    path: '/dashboard/member-request',
    icon: <Iconify icon="material-symbols:person-add" />,
    module: MODULE_NAME.MEMBER_REQUEST,
    allow: true,
  },
  {
    title: MODULE_NAME.PRIMARY_MEMBER_UPDATE,
    path: '/dashboard/update/member/profile',
    icon: <Iconify icon="mdi:account-group" />,
    module: MODULE_NAME.PRIMARY_MEMBER_UPDATE,
    allow: true,
  },
  {
    title: 'profile',
    path: '/dashboard/profile',
    icon: <Iconify icon="mdi:user" />,
    allow: true,
  },
  {
    title: 'About Us',
    path: '/dashboard/about-us',
    icon: <Iconify icon="mdi:about" />,
    module: MODULE_NAME.INFORMATIONS,
    allow: true,
  },
  {
    title: 'Project',
    path: '/dashboard/project',
    icon: <Iconify icon="mdi:folder-multiple" />,
    module: MODULE_NAME.PROJECTS,
    allow: true,
  },
  {
    title: 'Scheme',
    path: '/dashboard/scheme',
    icon: <Iconify icon="mdi:graph-outline" />,
    module: MODULE_NAME.SCHEMES,
    allow: true,
  },
  {
    title: MODULE_NAME.SETTING,
    path: '/dashboard/setting',
    icon: <Iconify icon="lets-icons:setting-fill" />,
    module: MODULE_NAME.SETTING,
    allow: true,
  },
];
