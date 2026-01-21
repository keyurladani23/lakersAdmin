import type { BoxProps } from '@mui/material/Box';
import type { CardProps } from '@mui/material/Card';

import { useNavigate } from 'react-router-dom';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Button from '@mui/material/Button';
import Avatar from '@mui/material/Avatar';
import { Typography } from '@mui/material';
import CardHeader from '@mui/material/CardHeader';
import ListItemText from '@mui/material/ListItemText';

import { fToNow } from 'src/utils/format-time';

import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { useImagePreview } from 'src/components/image/image_preview';

import type { PostItemProps } from '../blog/post-item';

// ----------------------------------------------------------------------

type Props = CardProps & {
  title?: string;
  subheader?: string;
  list: PostItemProps[];
};

// Helper function to remove all HTML tags and decode HTML entities
const stripHtmlTags = (content: string): string => {
  if (!content) return '';

  // Remove all HTML tags
  let cleanContent = content.replace(/<[^>]*>/g, '');

  // Replace common HTML entities
  cleanContent = cleanContent
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'");

  // Clean up extra whitespace
  cleanContent = cleanContent.replace(/\s+/g, ' ').trim();
  return cleanContent;
};
// export const News = lazy(() => import('src/pages/news'));

export function AnalyticsNews({ title, subheader, list, ...other }: Props) {
  const navigate = useNavigate();

  const handleNewsView = () => {
    navigate('/dashboard/news');
  };
  return (
    <Card {...other}>
      <CardHeader title={title} subheader={subheader} sx={{ mb: 1 }} />

      <Scrollbar sx={{ minHeight: 167 }}>
        {list?.length > 0 ? (
          <Box sx={{ minWidth: 640 }}>
            {list.map((post) => (
              <PostItem key={post.id} item={post} />
            ))}
          </Box>
        ) : (
          <Typography
            sx={{
              height: '167px',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
            }}
            variant="h5"
          >
            No records found!
          </Typography>
        )}
      </Scrollbar>

      <Box sx={{ p: 2, textAlign: 'right' }}>
        <Button
          size="small"
          color="inherit"
          endIcon={<Iconify icon="eva:arrow-ios-forward-fill" width={18} sx={{ ml: -0.5 }} />}
          onClick={() => handleNewsView()}
        >
          View all
        </Button>
      </Box>
    </Card>
  );
}

// ----------------------------------------------------------------------

function PostItem({ sx, item, ...other }: BoxProps & { item: any }) {
  const { showImage } = useImagePreview();
  return (
    <Box
      sx={{
        py: 2,
        px: 3,
        gap: 2,
        display: 'flex',
        alignItems: 'center',
        borderBottom: (theme) => `dashed 1px ${theme.vars.palette.divider}`,
        ...sx,
      }}
      {...other}
    >
      <Avatar
        variant="rounded"
        alt={item.title}
        src={item?.news_images[0]?.image}
        sx={{ width: 48, height: 48, flexShrink: 0 }}
        onClick={() => showImage(item?.news_images[0]?.image, true)}
        style={{
          cursor: 'pointer',
        }}
      />

      <ListItemText
        primary={item.title}
        secondary={stripHtmlTags(item?.content)}
        primaryTypographyProps={{ noWrap: true, typography: 'subtitle2' }}
        secondaryTypographyProps={{ mt: 0.5, noWrap: true, component: 'span' }}
      />

      <Box sx={{ flexShrink: 0, color: 'text.disabled', typography: 'caption' }}>
        {fToNow(item.createdAt)}
      </Box>
    </Box>
  );
}
