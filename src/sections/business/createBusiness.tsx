import * as yup from 'yup';
import { enqueueSnackbar } from 'notistack';
import { yupResolver } from '@hookform/resolvers/yup';
import { useState, useEffect, useCallback } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';

import {
  addBusinessApi,
  editBusinessApi,
  updateBusinessApi,
  fetchBusinessSubCategoriesListApi,
} from 'src/api/business';

import { Box, Grid, Stack, Button, Typography } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';

import { countries } from 'src/utils/countries';
import { STATUS, FOLDER_NAME, FORM_VALIDATION } from 'src/utils/constants';

import { Iconify } from 'src/components/iconify';
import RHFEditor from 'src/components/hook-form/rhf-editor';
import { RHFUploadAvatar } from 'src/components/hook-form/rhf-upload';
import FormProvider, { RHFCheckbox, RHFTextField, RHFAutocomplete } from 'src/components/hook-form';

import ActionNote from '../note';
import ServiceForm from './ServiceForm';
import GoogleMapData from '../about-us/googleMap/googleMap';

interface Type {
  formType: string;
  fetchBusinessList: any;
  openBusinessForm: any;
  editBusinessRowId: string | number | any;
  setFormType: any;
  businessCategories: any;
  businessMemberList: any;
}

const CreateBusiness = ({
  formType,
  setFormType,
  fetchBusinessList,
  openBusinessForm,
  editBusinessRowId,
  businessCategories,
  businessMemberList,
}: Type) => {
  const openNoteForm = useBoolean();
  const [businessSubCategories, setBusinessSubCategoriesList] = useState<any>([]);

  //  Validation Schema
  const validationSchema = yup.object().shape({
    name: yup
      .string()
      .trim()
      .min(1, FORM_VALIDATION?.REQUIRED?.BUSINESS?.BUSINESS_NAME)
      .required(FORM_VALIDATION?.REQUIRED?.BUSINESS?.BUSINESS_NAME),
    category_id: yup.object().required(FORM_VALIDATION?.REQUIRED?.BUSINESS?.BUSINESS_CATEGORY),
    subcategory_id: yup
      .object()
      .required(FORM_VALIDATION?.REQUIRED?.BUSINESS?.BUSINESS_SUBCATEGORY),
    member_id: yup.object().required(FORM_VALIDATION?.REQUIRED?.HEAD_MEMBER),
    owner_name: yup
      .string()
      .trim()
      .min(1, FORM_VALIDATION?.REQUIRED?.BUSINESS?.BUSINESS_OWNER_NAME)
      .required(FORM_VALIDATION?.REQUIRED?.BUSINESS?.BUSINESS_OWNER_NAME),
    about: yup
      .string()
      .trim()
      .min(1, FORM_VALIDATION?.REQUIRED?.BUSINESS?.ABOUT_BUSINESS)
      .required(FORM_VALIDATION?.REQUIRED?.BUSINESS?.ABOUT_BUSINESS),
    address: yup
      .string()
      .trim()
      .min(1, FORM_VALIDATION?.REQUIRED?.ADDRESS)
      .required(FORM_VALIDATION?.REQUIRED?.ADDRESS),
    email: yup
      .string()
      .email(FORM_VALIDATION?.REQUIRED?.INVALID?.EMAIL)
      .matches(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, FORM_VALIDATION?.REQUIRED?.INVALID?.EMAIL)
      .required(FORM_VALIDATION?.REQUIRED?.EMAIL),
    country_code: yup.object().required(FORM_VALIDATION?.REQUIRED?.COUNTRY_CODE),
    phone_number: yup
      .string()
      .required(FORM_VALIDATION?.REQUIRED?.MOBILE_NUMBER)
      .matches(/^[0-9]+$/, FORM_VALIDATION?.REQUIRED?.MATCH?.MOBILE_NUMBER)
      .min(10, FORM_VALIDATION?.REQUIRED?.RANGE?.MOBILE_NUMBER),
    wp_number: yup
      .string()
      .required(FORM_VALIDATION?.REQUIRED?.WHATSAPP_NUMBER)
      .matches(/^[0-9]+$/, FORM_VALIDATION?.REQUIRED?.MATCH?.WHATSAPP_NUMBER)
      .min(10, FORM_VALIDATION?.REQUIRED?.RANGE?.WHATSAPP_NUMBER),
    is_active: yup.object().required(FORM_VALIDATION?.REQUIRED?.STATUS),
    business_images: yup
      .string()
      .nullable()
      .required(FORM_VALIDATION?.REQUIRED?.BUSINESS?.BUSINESS_IMAGE),

    instagram_link: yup
      .string()
      .trim()
      .url('Please enter a valid instagram url')
      .nullable()
      .transform((value) => (value === '' ? null : value)),

    link: yup
      .string()
      .trim()
      .url('Please enter a valid website url')
      .nullable()
      .transform((value) => (value === '' ? null : value)),

    facebook_link: yup
      .string()
      .trim()
      .url('Please enter a valid facebook url')
      .nullable()
      .transform((value) => (value === '' ? null : value)),

    youtube_link: yup
      .string()
      .trim()
      .url('Please enter a valid youTube url')
      .nullable()
      .transform((value) => (value === '' ? null : value)),

    linkedin_link: yup
      .string()
      .trim()
      .url('Please enter a valid linkedIn url')
      .nullable()
      .transform((value) => (value === '' ? null : value)),

    business_services: yup.array().of(
      yup.object().shape({
        title: yup
          .string()
          .trim()
          .min(1, FORM_VALIDATION?.REQUIRED?.TITLE)
          .required(FORM_VALIDATION?.REQUIRED?.TITLE),
        price: yup
          .string()
          .required(FORM_VALIDATION?.REQUIRED?.PRICE)
          .matches(/^[0-9]+$/, FORM_VALIDATION?.REQUIRED?.MATCH?.PRICE),
        description: yup
          .string()
          .trim()
          .min(1, FORM_VALIDATION?.REQUIRED?.DESCRIPTION)
          .required(FORM_VALIDATION?.REQUIRED?.DESCRIPTION),
      })
    ),
  });

  // Form defaultValues
  const defaultValues = {
    name: '',
    business_images: null,

    logo: null,

    category_id: null,
    subcategory_id: null,
    member_id: null,
    owner_name: '',
    about: '',
    longitude: 0,
    latitude: 0,
    business_services: [
      {
        service_image: '',
        title: '',
        price: '',
        description: '',
      },
    ],
    address: '',
    email: '',
    phone_number: '',
    country_code: { code: 'IN', label: 'India', phone: '91' },
    wp_number: '',
    instagram_link: '',
    link: '',
    facebook_link: '',
    youtube_link: '',
    linkedin_link: '',
    is_verified: 0,
    is_active: { id: 1, label: 'Active' },
  };

  const methods = useForm({
    // @ts-ignore
    resolver: yupResolver(validationSchema),
    defaultValues,
    context: { formType },
  });

  const {
    handleSubmit,
    formState: { isSubmitting },
    setValue,
    watch,
    control,
  } = methods;

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'business_services',
  });

  // Form submit handler
  const onSubmit = handleSubmit(async (data: any) => {
    // if (!data?.note || data.note === '') {
    //   openNoteForm.onTrue();
    //   return;
    // }
    const businessAddData = {
      ...data,
      name: data?.name,
      category_id: data?.category_id?.id,
      subcategory_id: data?.subcategory_id?.id,
      member_id: data?.member_id?.id,
      owner_name: data?.owner_name,
      address: data?.address,
      about: data?.about,
      email: data?.email,
      longitude: data?.longitude,
      latitude: data?.latitude,
      country_code: `+${data.country_code.phone}`,
      phone_number: +data.phone_number,
      wp_number: +data.wp_number,
      instagram_link: data?.instagram_link,
      link: data?.link,
      facebook_link: data?.facebook_link,
      youtube_link: data?.youtube_link,
      linkedin_link: data?.linkedin_link,
      is_verified: +data.is_verified,

      is_active: +data.is_active.id,
      business_services: data?.business_services || [],

      logo: data?.logo,
    };

    if (formType !== 'edit') {
      const response = await addBusinessApi({ businessAddData });

      if (response?.status === 200) {
        fetchBusinessList({});
        openBusinessForm.onFalse();
        openNoteForm.onFalse();
        enqueueSnackbar(response?.data?.message, { variant: 'success' });
      } else {
        enqueueSnackbar(response?.data?.message, { variant: 'error' });
      }
    } else {
      const admindata = {
        ...data,
        name: data?.name,
        category_id: data?.category_id?.id,
        subcategory_id: data?.subcategory_id?.id,
        member_id: data?.member_id?.id,
        owner_name: data?.owner_name,
        about: data?.about,
        email: data?.email,
        country_code: `+${data.country_code.phone}`,
        phone_number: +data.phone_number,
        longitude: data?.longitude,
        latitude: data?.latitude,
        wp_number: +data.wp_number,
        instagram_link: data?.instagram_link,
        link: data?.link,
        address: data?.address,
        facebook_link: data?.facebook_link,
        youtube_link: data?.youtube_link,
        linkedin_link: data?.linkedin_link,
        is_verified: +data.is_verified,
        is_active: +data.is_active.id,
        business_services: data?.business_services || [],

        logo: data?.logo,

        id: editBusinessRowId,
      };

      const response = await updateBusinessApi({ admindata });
      // const responseVarificationStatus = await toggleVerificationStatusApi({
      //   data: {
      //     tableName: MODULE_NAME.BUSINESS,
      //     is_verified: admindata?.is_verified === 0 ? 0 : 1,
      //     id: admindata.id,
      //   },
      // });

      if (response?.status === 200) {
        fetchBusinessList({});
        openBusinessForm.onFalse();
        openNoteForm.onFalse();
        enqueueSnackbar(response?.data?.message, { variant: 'success' });
      } else {
        enqueueSnackbar(response?.data?.message, { variant: 'error' });
      }
    }
  });

  // fetch sub Categories  List
  const fetchSubCategoryListData = useCallback(async (categoryId?: number) => {
    const response = await fetchBusinessSubCategoriesListApi({
      filters: {
        category_id: categoryId,
      },
    });
    if (response.status === 200) {
      setBusinessSubCategoriesList(response?.data?.data?.rows);
    }
  }, []);

  // Business get by id
  const fetchBusinessDetailsById = useCallback(async () => {
    const response = await editBusinessApi({ id: editBusinessRowId });

    if (response?.status === 200) {
      const businessData = response?.data?.data;

      setValue('business_images', response?.data?.data?.business_images[0]?.image);

      setValue('name', response?.data?.data?.name);
      setValue('owner_name', response?.data?.data?.owner_name);
      setValue('email', response?.data?.data?.email);
      setValue('phone_number', response?.data?.data?.phone_number);
      setValue('wp_number', response?.data?.data?.wp_number);
      setValue('about', response?.data?.data?.about);
      setValue('address', response?.data?.data?.address);
      setValue('instagram_link', response?.data?.data?.instagram_link);
      setValue('link', response?.data?.data?.link);
      setValue('facebook_link', response?.data?.data?.facebook_link);
      setValue('youtube_link', response?.data?.data?.youtube_link);
      setValue('linkedin_link', response?.data?.data?.linkedin_link);
      setValue('longitude', response?.data?.data?.longitude);
      setValue('latitude', response?.data?.data?.latitude);
      setValue('business_services', businessData?.business_services || []);

      setValue('is_verified', response?.data?.data?.is_verified ? 1 : 0);

      const findCategories = await businessCategories?.find(
        (role: any) => role.id === response?.data?.data?.category_id
      );
      setValue('category_id', findCategories);

      // const findSubCategories = await businessSubCategories?.find(
      //   (role: any) => role.id === response?.data?.data?.subcategory_id
      // );
      // setValue('subcategory_id', findSubCategories);

      if (findCategories?.id) {
        const subCatResponse = await fetchBusinessSubCategoriesListApi({
          filter: {
            category_id: findCategories.id,
          },
        });

        if (subCatResponse.status === 200) {
          const subCategories = subCatResponse?.data?.data?.rows || [];
          setBusinessSubCategoriesList(subCategories);

          // Then set the subcategory
          const findSubCategories = subCategories.find(
            (role: any) => role.id === response?.data?.data?.subcategory_id
          );
          setValue('subcategory_id', findSubCategories);
        }
      }

      const findMember = await businessMemberList?.find(
        (role: any) => role.id === response?.data?.data?.member_id
      );

      setValue('member_id', findMember);

      const status: any = await STATUS?.find(
        (statusId: any) => +statusId.id === response?.data?.data?.is_active
      );
      setValue('is_active', status);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editBusinessRowId, setValue, businessCategories]);

  useEffect(() => {
    if (editBusinessRowId && formType === 'edit') {
      fetchBusinessDetailsById();
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editBusinessRowId, formType, businessCategories]);

  useEffect(() => {
    const categoryId = watch('category_id') as { id?: number } | null;
    if (categoryId?.id) {
      fetchSubCategoryListData(categoryId.id);
      // Reset subcategory when category changes
      setValue('subcategory_id', null);
    } else {
      setBusinessSubCategoriesList([]);
      setValue('subcategory_id', null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watch('category_id'), setValue]);

  const handleAddService = () => {
    append({
      service_image: '',
      title: '',
      price: '',
      description: '',
    });
  };

  const handleRemoveService = (index: number) => {
    remove(index);
  };

  return (
    <>
      <FormProvider methods={methods} onSubmit={onSubmit}>
        <Grid container spacing={3} sx={{ p: 1 }}>
          <Grid item xs={12} md={12} sx={{ paddingTop: '20px !important' }}>
            <Typography variant="caption" sx={{ mb: '12px', fontSize: '16px' }}>
              Business Image *
            </Typography>
            <RHFUploadAvatar
              name="business_images"
              maxSize={3145728}
              folder={FOLDER_NAME.BUSINESS}
              onHandleDrop={(fileName: any, options) => {
                setValue('logo', fileName, options);
                setValue('business_images', fileName, options);
              }}
              helperText
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <RHFTextField fullWidth name="name" label="Business Name" required />
          </Grid>

          <Grid item xs={12} md={6}>
            <RHFTextField fullWidth name="owner_name" label="Business Owner Name" required />
          </Grid>

          <Grid item xs={12} md={6}>
            <RHFAutocomplete
              fullWidth
              name="category_id"
              label="Business Category"
              options={businessCategories}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              getOptionLabel={(option: any) => `${option.name}`}
              onChange={(_event, newValue: any) =>
                setValue('category_id', newValue || null, { shouldValidate: true })
              }
              renderOption={(props, option) => (
                <li {...props} key={option.id}>
                  {`${option.name} `}
                </li>
              )}
              required
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <RHFAutocomplete
              fullWidth
              name="subcategory_id"
              label="Business Subcategory"
              options={businessSubCategories}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              getOptionLabel={(option: any) => `${option.name}`}
              onChange={(_event, newValue: any) =>
                setValue('subcategory_id', newValue || null, { shouldValidate: true })
              }
              renderOption={(props, option) => (
                <li {...props} key={option.id}>
                  {`${option.name} `}
                </li>
              )}
              required
            />
          </Grid>

          <Grid item xs={12} md={12}>
            <Typography variant="caption" sx={{ mb: '12px', fontSize: '16px' }}>
              About Business *
            </Typography>
            <RHFEditor name="about" />
            {/* <RHFTextField
              fullWidth
              name="about"
              label="About Business"
              rows={4}
              multiline
              required
            /> */}
          </Grid>

          <Grid item xs={12} md={6}>
            <RHFAutocomplete
              fullWidth
              name="member_id"
              label="Head Member"
              options={businessMemberList}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              getOptionLabel={(option: any) =>
                `${option.first_name} ${option.middle_name} ${option.surname} (${option.member_number})`
              }
              onChange={(_event, newValue: any) =>
                setValue('member_id', newValue || null, { shouldValidate: true })
              }
              renderOption={(props, option) => (
                <li {...props} key={option.id}>
                  {`${option.first_name} ${option.middle_name} ${option.surname} (${option.member_number})`}
                </li>
              )}
              required
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFTextField fullWidth name="email" label="Email" required />
          </Grid>
          <Grid item xs={12} md={6}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems="flex-start">
              <RHFAutocomplete
                type="country"
                options={countries}
                name="country_code"
                label="Country Code"
                required
                getOptionLabel={(option: any) => `+${option.phone}`}
                isOptionEqualToValue={(option, value) => option.phone === value?.phone}
                onChange={(_event, newValue: any) => setValue('country_code', newValue || null)}
              />
              <RHFTextField
                fullWidth
                name="phone_number"
                label="Mobile No"
                required
                inputProps={{
                  maxLength: 10,
                  inputMode: 'numeric',
                  pattern: '[0-9]*',
                }}
              />
            </Stack>
          </Grid>

          <Grid item xs={12} md={6}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems="flex-start">
              <RHFAutocomplete
                type="country"
                options={countries}
                name="country_code"
                label="Country Code"
                required
                getOptionLabel={(option: any) => `+${option.phone}`}
                isOptionEqualToValue={(option, value) => option.phone === value?.phone}
                onChange={(_event, newValue: any) => setValue('country_code', newValue || null)}
              />
              <RHFTextField
                fullWidth
                name="wp_number"
                label="WhatsApp No"
                required
                inputProps={{
                  maxLength: 10,
                  inputMode: 'numeric',
                  pattern: '[0-9]*',
                }}
              />
            </Stack>
          </Grid>

          <Grid item xs={12} md={12}>
            <RHFTextField fullWidth name="address" label="Address" rows={4} multiline required />
          </Grid>

          <Grid
            item
            xs={12}
            md={12}
            sx={{
              paddingTop: '30px !important',
            }}
          >
            <GoogleMapData
              onLocationChange={(loc) => {
                setValue('longitude', loc?.lng);
                setValue('latitude', loc?.lat);
              }}
            />
          </Grid>

          {/* Service  */}
          <Grid item xs={12} md={12}>
            <Typography variant="h6">Business Services</Typography>
          </Grid>
          <Grid item xs={12}>
            {fields.map((item, index) => (
              <Box
                key={item.id}
                sx={{
                  p: 2,
                  mb: 2,
                  boxShadow: 'rgba(17, 17, 26, 0.1) 0px 4px 16px, rgba(17, 17, 26, 0) 0px 8px 32px',
                }}
              >
                <ServiceForm
                  index={index}
                  setValue={setValue}
                  services={fields}
                  handleRemoveService={handleRemoveService}
                />
              </Box>
            ))}

            <Box textAlign="right">
              <Button
                variant="contained"
                sx={{ bgcolor: '#255DA7', mt: 2 }}
                startIcon={<Iconify icon="mingcute:add-line" />}
                onClick={handleAddService}
              >
                Add Service
              </Button>
            </Box>
          </Grid>

          <Grid item xs={12} md={12}>
            <Typography variant="h6">Social Media Links</Typography>
          </Grid>

          <Grid item xs={12} md={6}>
            <RHFTextField fullWidth name="link" label="Business Website Link" />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFTextField fullWidth name="facebook_link" label="Facebook Link" />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFTextField fullWidth name="instagram_link" label="Instagram Link" />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFTextField fullWidth name="youtube_link" label="YouTube Link" />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFTextField fullWidth name="linkedin_link" label="LinkedIn Link" />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFAutocomplete
              fullWidth
              name="is_active"
              label="Status"
              // options={statusOptions}
              options={STATUS}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              getOptionLabel={(option: any) => option.label}
              onChange={(_event, newValue: any) =>
                setValue('is_active', newValue || null, { shouldValidate: true })
              }
              required
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <RHFCheckbox
              name="is_verified"
              onValChange={(_, checked) => setValue('is_verified', checked ? 1 : 0)}
              checked={watch('is_verified') === 1}
              label="This Business is verified"
            />
          </Grid>
        </Grid>
        <Stack direction="row" gap="15px" justifyContent="end" mt="10px">
          <Button
            variant="contained"
            sx={{ bgcolor: '#255DA7' }}
            type="submit"
            disabled={isSubmitting}
          >
            {formType === 'add' ? 'Add Business' : 'Edit Business'}
          </Button>
          <Button
            variant="outlined"
            onClick={() => {
              openBusinessForm.onFalse();
              setFormType('');
            }}
          >
            Cancel
          </Button>
        </Stack>
      </FormProvider>
      <ActionNote
        openNoteForm={openNoteForm}
        handleFormSubmit={handleSubmit}
        setNoteValue={setValue}
        onFormSubmit={onSubmit}
      />
    </>
  );
};

export default CreateBusiness;
