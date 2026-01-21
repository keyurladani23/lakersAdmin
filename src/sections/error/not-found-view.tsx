import { SimpleLayout } from 'src/layouts/simple';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';

import { RouterLink } from 'src/routes/components';

// ----------------------------------------------------------------------

interface NotFoundViewProps {
  title: string;
  subtitle: string;
  image: string;
  buttonLink: string;
  buttonText: string;
}

export function NotFoundView({
  title,
  subtitle,
  image,
  buttonLink,
  buttonText,
}: NotFoundViewProps) {
  return (
    <SimpleLayout content={{ compact: true }}>
      <Container>
        <Typography variant="h3" sx={{ mb: 2 }}>
          {title}
        </Typography>

        <Typography sx={{ color: 'text.secondary' }}>{subtitle}</Typography>

        <Box
          component="img"
          src={image}
          sx={{
            width: 320,
            height: 'auto',
            my: { xs: 5, sm: 7 },
          }}
        />

        <Button
          component={RouterLink}
          href={buttonLink}
          size="large"
          variant="contained"
          color="inherit"
        >
          {buttonText}
        </Button>
      </Container>
    </SimpleLayout>
  );
}
