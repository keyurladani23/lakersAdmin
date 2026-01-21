import { useWatch, useFormContext } from 'react-hook-form';

import { ClearIcon } from '@mui/x-date-pickers';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import {
  Grid,
  Stack,
  Accordion,
  IconButton,
  Typography,
  AccordionDetails,
  AccordionSummary,
} from '@mui/material';

import { FOLDER_NAME } from 'src/utils/constants';

import { RHFTextField } from 'src/components/hook-form';
import { RHFUploadAvatar } from 'src/components/hook-form/rhf-upload';

const ServiceForm = ({ index, setValue, services, handleRemoveService }: any) => {
  const { control } = useFormContext();

  const titleValue = useWatch({
    control,
    name: `business_services.${index}.title`,
  });

  return (
    <Accordion defaultExpanded={index === 1}>
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Typography variant="subtitle1">
          Service {index + 1} {titleValue ? `(${titleValue})` : ''}
        </Typography>
        {services.length > 1 ? (
          <IconButton
            aria-label="close"
            onClick={(e) => {
              e.stopPropagation();
              handleRemoveService(index);
            }}
            sx={{ marginLeft: 'auto' }}
          >
            <ClearIcon fontSize="small" />
          </IconButton>
        ) : null}
      </AccordionSummary>
      <AccordionDetails>
        <Stack spacing={2}>
          <Stack direction="row" alignItems="center" spacing={2}>
            <Grid
              item
              xs={12}
              md={12}
              sx={{
                paddingTop: '20px !important',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <RHFUploadAvatar
                name={`business_services.${index}.business_service_images[${0}].service_image`}
                maxSize={3145728}
                folder={FOLDER_NAME.BUSINESS_SERVICES}
                onHandleDrop={(fileName: any, options) => {
                  setValue(
                    `business_services.${index}.business_service_images[${0}].service_image`,
                    fileName,
                    options
                  );
                  setValue(`business_services.${index}.service_image`, fileName, options);
                }}
                helperText
              />
            </Grid>
          </Stack>
          <RHFTextField name={`business_services.${index}.title`} label="Title" required />
          <RHFTextField
            name={`business_services.${index}.description`}
            label="Description"
            multiline
            rows={4}
            required
          />
          <RHFTextField name={`business_services.${index}.price`} label="Price" required />
        </Stack>
      </AccordionDetails>
    </Accordion>
  );
};
export default ServiceForm;
