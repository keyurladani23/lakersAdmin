import * as yup from 'yup';
import { useSnackbar } from 'notistack';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useRef, useState, useEffect, useCallback } from 'react';

import { getJsonDataApi } from 'src/api/util';
import { fetchEducationListApi } from 'src/api/education';
import { fetchOccupationListApi } from 'src/api/occupation';
import { fetchVillageListApi, fetchDistrictListApi } from 'src/api/location';
import {
  addMemberApi,
  editMemberApi,
  updateMemberApi,
  fetchMemberListApi,
  fetchSurnameListApi,
} from 'src/api/member';

import { Grid, Stack, Button, Typography } from '@mui/material';
import ArrowRightAltIcon from '@mui/icons-material/ArrowRightAlt';

import { useBoolean } from 'src/hooks/use-boolean';
import useTreeDataStore from 'src/hooks/use-zustand';

import { countries } from 'src/utils/countries';
import { STATUS, FOLDER_NAME, PAYMENT_MODE, FORM_VALIDATION } from 'src/utils/constants';

import RHFDatePicker from 'src/components/hook-form/rhf-date-picker';
import { RHFUploadAvatar } from 'src/components/hook-form/rhf-upload';
import ListboxComponent from 'src/components/hook-form/customeScrollList';
import FormProvider, {
  RHFCheckbox,
  RHFTextField,
  RHFRadioGroup,
  RHFAutocomplete,
} from 'src/components/hook-form';

import ActionNote from '../note';

interface MemberFormProps {
  openMemberForm: any;
  editMemberRowId: string | number | any;
  formType: string;
  fetchMemberList: any;
  parentId: any;
}
const MemberForm = ({
  openMemberForm,
  editMemberRowId,
  formType,
  fetchMemberList,
  parentId,
}: MemberFormProps) => {
  const { enqueueSnackbar } = useSnackbar();
  const { subMemberData, mainMember } = useTreeDataStore();
  const [memberList, setMemberList] = useState([]);
  const [educationList, setEducationList] = useState([]);
  const [occupationList, setOccupationList] = useState([]);
  const [districtList, setDistrictList] = useState([]);
  const [villageList, setVillageList] = useState<any[]>([]);
  const [inputValue, setInputValue] = useState<string>();

  const [relationList, setRelationList] = useState([]);
  const [maritalStatusList, setMaritalStatusList] = useState([]);
  const [bloodGroupList, setBloodGroupList] = useState([]);
  const hasFetchedInitialData = useRef(false);
  const [surnameList, setSurnameList] = useState([]);
  const openNoteForm = useBoolean();

  const defaultValues = {
    first_name: '',
    middle_name: '',
    surname: '',
    maternal_surname: '',
    mobile_number: '',
    birth_date: null,
    blood_group: null,
    education_id: null,
    marital_status: null,
    current_address: '',
    gender: 'Male',
    native_district: '',
    native_taluka: '',
    native_village: null,
    show_main_number: 0,
    occupation_id: null,
    image: '',
    is_verified: 0,
    is_head_person: formType === 'addSubMember' && parentId ? 0 : 1,
    parent_id: null,
    relation: null,
    member_number: '',
    house_in_village: 0,
    land_in_village: 0,
    total_lands: 0,
    self_owership: 0,
    country_code: { code: 'IN', label: 'India', phone: '91' },
    is_active: { id: '1', label: 'Active' },
    payment_mode: { id: 'online', label: 'Online', value: 'online' },
  };
  const validationSchema = yup.object().shape({
    first_name: yup
      .string()
      .trim()
      .min(1, FORM_VALIDATION?.REQUIRED?.FIRST_NAME)
      .required(FORM_VALIDATION?.REQUIRED?.FIRST_NAME),
    middle_name: yup
      .string()
      .trim()
      .min(1, FORM_VALIDATION?.REQUIRED?.MIDDLE_NAME)
      .required(FORM_VALIDATION?.REQUIRED?.MIDDLE_NAME),
    mobile_number: yup
      .string()
      .when('is_head_person', ([isHeadPerson], schema) =>
        isHeadPerson === 1 || isHeadPerson === '1'
          ? schema
              .required(FORM_VALIDATION?.REQUIRED?.MOBILE_NUMBER)
              .min(10, FORM_VALIDATION?.REQUIRED?.TEN_DIGIT_MOBILE_NUMBER)
          : schema.nullable()
      ),
    birth_date: yup.date().nullable(),
    blood_group: yup
      .object()
      .nullable()
      .transform((value) => (value === '' ? null : value)),
    education_id: yup
      .object()
      .nullable()
      .transform((value) => (value === '' ? null : value)),
    surname: yup
      .object()
      .nullable()
      .transform((value) => (value === '' ? null : value))
      .required(FORM_VALIDATION?.REQUIRED?.SURNAME),
    maternal_surname: yup
      .object()
      .nullable()
      .transform((value) => (value === '' ? null : value)),
    marital_status: yup
      .object()
      .nullable()
      .transform((value) => (value === '' ? null : value)),
    current_address: yup.string().nullable(),
    native_district: yup.string().nullable(),
    native_taluka: yup.string().nullable(),
    native_village: yup
      .object()
      .nullable()
      .transform((value) => (value === '' ? null : value)),
    occupation_id: yup.object().nullable(),
    image: yup.string().nullable(),
    is_head_person: yup.number().oneOf([0, 1]).nullable(),
    gender: yup.string().nullable(),
    parent_id: yup
      .object()
      .when('is_head_person', ([isHeadPerson], schema) =>
        isHeadPerson === 0
          ? schema.required(FORM_VALIDATION?.REQUIRED?.HEAD_MEMBER)
          : schema
              .nullable()
              .transform((value) => (value === '' || value === undefined ? null : value))
      ),
    show_main_number: yup.number().oneOf([0, 1]).nullable(),
    relation: yup
      .object()
      .when('is_head_person', ([isHeadPerson], schema) =>
        isHeadPerson === 0
          ? schema.required(FORM_VALIDATION?.REQUIRED?.HEAD_OF_FAMILY)
          : schema
              .nullable()
              .transform((value) => (value === '' || value === undefined ? null : value))
      ),
    member_number: yup
      .string()
      .when('is_head_person', ([isHeadPerson], schema) =>
        isHeadPerson === 1 || isHeadPerson === '1'
          ? schema.required(FORM_VALIDATION?.REQUIRED?.MEMBER_NUMBER)
          : schema.nullable()
      ),
    payment_mode: yup
      .object()
      .when('is_head_person', ([isHeadPerson], schema) =>
        isHeadPerson === 0
          ? schema
              .nullable()
              .transform((value) => (value === '' || value === undefined ? null : value))
          : schema.required(FORM_VALIDATION?.REQUIRED?.PAYMENT_MODE)
      ),
    country_code: yup.object().nullable(),
    house_in_village: yup.number().nullable(),
    land_in_village: yup.number().nullable(),
    total_lands: yup.number().nullable(),
    self_owership: yup.number().nullable(),
    is_active: yup
      .object()
      .transform((value) => (value === '' ? null : value))
      .nullable(),
  });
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
  } = methods;

  const watchHedFamilyMember = watch('is_head_person') === 1;

  const onSubmit = handleSubmit(async (data: any) => {
    if (!data?.note || data.note === '') {
      openNoteForm.onTrue();
      return;
    }
    try {
      const memberdata = {
        ...data,
        mobile_number: +data.mobile_number,
        gender: data?.gender,
        show_main_number: data.show_main_number ? 1 : 0,
        country_code: data?.country_code?.phone ? `+${data?.country_code?.phone}` : null,
        is_active: data.is_active.id ? +data.is_active.id : null,
        surname: data.surname.name,
        surname_id: data?.surname?.id ?? null,
        maternal_surname: data?.maternal_surname?.id ? data.maternal_surname?.name : null,
        maternal_surname_id: data.maternal_surname?.id ?? null,
        parent_id: watchHedFamilyMember ? null : data.parent_id?.id,
        relation: watchHedFamilyMember ? '' : data.relation.label,
        marital_status: data?.marital_status?.label ?? null,
        payment_mode: watchHedFamilyMember ? (data?.payment_mode?.value ?? null) : null,
        blood_group: data?.blood_group?.label ?? null,
        education_id: data?.education_id?.id ?? null,
        occupation_id: data?.occupation_id?.id ?? null,
        native_village: data?.native_village?.name ?? null,
        house_in_village: data?.house_in_village,
        land_in_village: data?.land_in_village,
        total_lands: data?.land_in_village === 1 ? data?.total_lands : 0,
        self_owership: data?.self_owership,
        image: data?.image?.split('/')?.pop(),
        ...(formType === 'edit' && editMemberRowId && { id: editMemberRowId }),
      };

      let response;
      if (editMemberRowId && formType === 'edit') {
        response = await updateMemberApi({ memberdata });
      } else {
        response = await addMemberApi({ memberdata });
      }

      if (response?.status === 200) {
        fetchMemberList();
        openMemberForm.onFalse();
        openNoteForm.onFalse();
        enqueueSnackbar(response?.data?.message || 'Member saved successfully!', {
          variant: 'success',
        });
      } else {
        enqueueSnackbar(response?.data?.message || 'Something went wrong.', {
          variant: 'error',
        });
      }
    } catch (error: any) {
      enqueueSnackbar(error?.response?.data?.message || 'Something went wrong.', {
        variant: 'error',
      });
    }
  });

  const fetchMemberMainList = async () => {
    const response = await fetchMemberListApi({
      data: {
        filters: {
          is_head_person: '1',
          is_active: '1',
        },
        sortBy: [{ id: 'first_name', value: 'asc' }],
      },
    });
    if (response?.status === 200) {
      setMemberList(response?.data?.data?.rows);
    }
  };

  const fetchInitialData = async () => {
    try {
      const [educationRes, villageRes, occupationRes, districtRes, jsondataRes, surnameRes] =
        await Promise.all([
          fetchEducationListApi(),
          fetchVillageListApi({
            sortBy: [{ id: 'name', value: 'asc' }],
          }),
          fetchOccupationListApi({
            sortBy: [{ id: 'name', value: 'asc' }],
          }),
          fetchDistrictListApi({}),
          getJsonDataApi(),
          fetchSurnameListApi(),
        ]);

      if (educationRes?.status === 200) {
        setEducationList(educationRes?.data?.data?.rows || []);
      }

      if (occupationRes?.status === 200) {
        setOccupationList(occupationRes?.data?.data?.rows || []);
      }

      if (districtRes?.status === 200) {
        const districts = districtRes?.data?.data?.rows || [];
        setDistrictList(districts);
      }

      if (jsondataRes?.status === 200) {
        setRelationList(jsondataRes?.data?.data?.relationData || []);
        setMaritalStatusList(jsondataRes?.data?.data?.maritalStatusData || []);
        setBloodGroupList(jsondataRes?.data?.data?.bloodGroupsData || []);
      }

      if (surnameRes?.status === 200) {
        setSurnameList(surnameRes?.data?.data?.rows || []);
      }
      if (villageRes?.status === 200) {
        const allVillages = villageRes.data.data.map((data: any) => ({
          name: data?.name,
          id: data?.id,
          taluka: {
            id: data?.taluka?.id,
            name: data?.taluka?.name,
          },
          district: {
            id: data?.taluka?.district?.id,
            name: data?.taluka?.district?.name,
          },
        }));

        setVillageList(allVillages);
      }
    } catch (error) {
      console.error('Error while fetching initial data:', error);
    }
  };

  // // Fetch Education list API Function
  // const fetchEducationList = async () => {
  //     let response = await fetchEducationListApi()
  //     if (response?.status === 200) {
  //         setEducationList(response?.data?.data?.rows);
  //     }
  // }

  // // Fetch Occupation list API Function
  // const fetchOccupationList = async () => {
  //     const response = await fetchOccupationListApi();
  //     if (response?.status === 200) {
  //         setOccupationList(response.data?.data?.rows || []);
  //     }
  // };

  // // Fetch District list API Function
  // const fetchDistrictList = async () => {
  //     const response = await fetchDistrictListApi();
  //     if (response?.status === 200) {
  //         setDistrictList(response.data?.data?.rows || []);
  //     }
  // };

  // // Fetch Taluka list API Function
  // const fetchTalukaList = async () => {
  //     const response = await fetchTalukaListApi();
  //     if (response?.status === 200) {
  //         setTalukaList(response.data?.data || []);
  //     }
  // };

  // // Fetch Village list API Function
  // const fetchVillageList = async () => {
  //     const response = await fetchVillageListApi();
  //     if (response?.status === 200) {
  //         setVillageList(response.data?.data || []);
  //     }
  // };

  // Fetch Member details by ID API Function
  const fetchMemberdetailsById = useCallback(async () => {
    const response = await editMemberApi({
      id: editMemberRowId,
    });
    if (response?.status === 200) {
      const memberData = response?.data?.data;
      setValue('image', memberData?.member_images?.image);
      setValue('first_name', memberData?.first_name);
      setValue('middle_name', memberData?.middle_name);
      // setValue('surname', memberData?.surname);
      setValue('maternal_surname', memberData?.maternal_surname);
      setValue('mobile_number', memberData?.mobile_number);
      setValue('show_main_number', memberData?.show_main_number);
      setValue('current_address', memberData?.current_address);
      setValue('native_district', memberData?.native_district);
      setValue('native_taluka', memberData?.native_taluka);
      setValue('is_verified', memberData?.is_verified);
      setValue('is_head_person', memberData?.is_head_person);
      setValue('member_number', memberData?.member_number);
      setValue('birth_date', memberData?.birth_date);
      setValue('gender', memberData?.gender);
      setValue('house_in_village', memberData?.house_in_village);
      setValue('land_in_village', memberData?.land_in_village);
      setValue('total_lands', memberData?.total_lands);
      setValue('self_owership', memberData?.self_owership);
      const status: any = STATUS?.find((statusId: any) => +statusId.id === memberData?.is_active);
      setValue('is_active', status);
      const headMember: any = memberList?.find(
        (member: any) => member.id === memberData?.parent_id
      );
      setValue('parent_id', headMember);
      const relation: any = relationList?.find((rel: any) => rel.label === memberData?.relation);
      setValue('relation', relation);
      const maritalStatus: any = maritalStatusList?.find(
        (stat: any) => stat.label === memberData?.marital_status
      );
      setValue('marital_status', maritalStatus);
      const paymentMode: any = PAYMENT_MODE?.find(
        (stat: any) => stat.value === memberData?.payment_mode
      );
      setValue('payment_mode', paymentMode ?? null);
      const bloodGroup: any = bloodGroupList?.find(
        (group: any) => group.label === memberData?.blood_group
      );
      setValue('blood_group', bloodGroup);
      const education: any = educationList?.find((edu: any) => edu.id === memberData?.education_id);
      setValue('education_id', education);
      const surname: any = surnameList?.find((edu: any) => edu?.id === memberData?.surname_id);
      setValue('surname', surname);
      const occupation: any = occupationList?.find(
        (occ: any) => occ.id === memberData?.occupation_id
      );

      setValue('occupation_id', occupation);
      const maternalSurname: any = surnameList?.find(
        (edu: any) => edu?.id === memberData?.maternal_surname_id
      );
      setValue('maternal_surname', maternalSurname);

      const nativeVillage: any = villageList?.find(
        (village: any) => village.name === memberData?.native_village
      );
      setValue('native_village', nativeVillage);
    }
  }, [
    editMemberRowId,
    setValue,
    memberList,
    relationList,
    maritalStatusList,
    bloodGroupList,
    educationList,
    surnameList,
    occupationList,
    villageList,
  ]);

  useEffect(() => {
    if (parentId && formType === 'addSubMember') {
      const headMember: any = memberList?.find((item: any) => item?.id === parentId);

      setValue('parent_id', headMember || null);
      // setValue('member_number', headMember ? headMember?.member_number : '');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [parentId, memberList]);

  useEffect(() => {
    fetchMemberMainList();
  }, []);

  useEffect(() => {
    if (editMemberRowId && formType === 'edit') {
      fetchMemberdetailsById();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editMemberRowId, formType, mainMember, subMemberData?.id, districtList]);

  useEffect(() => {
    if (!hasFetchedInitialData.current) {
      fetchInitialData();
      hasFetchedInitialData.current = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <FormProvider methods={methods} onSubmit={onSubmit}>
        <Stack justifyContent="start" mb="20px" pl="8px">
          <Typography variant="caption" sx={{ mb: '12px', fontSize: '16px' }}>
            Profile Image
          </Typography>
          <RHFUploadAvatar
            name="image"
            maxSize={3145728}
            folder={FOLDER_NAME.MEMBER}
            onHandleDrop={(fileName: any, options: any) => {
              setValue('image', fileName, options);
            }}
            helperText
          />
        </Stack>
        <Grid ml={1}>
          <RHFCheckbox
            name="is_head_person"
            onValChange={(_, checked) => setValue('is_head_person', checked ? 1 : 0)}
            checked={watch('is_head_person') === 1}
            label="This person is the head of the family"
            // @ts-ignore
            disabled={formType === 'addSubMember' && parentId}
          />
        </Grid>
        <Grid container spacing={3} sx={{ p: 1, mt: 2 }}>
          {!watchHedFamilyMember && (
            <Grid item xs={12} md={6}>
              <RHFAutocomplete
                options={memberList}
                fullWidth
                name="parent_id"
                label="Select Head Member"
                required
                readOnly={formType === 'addSubMember'}
                disabled={formType === 'addSubMember'}
                isOptionEqualToValue={(option: any, value: any) => option.id === value.id}
                getOptionLabel={(option: any) =>
                  option
                    ? `${option.first_name} ${option.middle_name} ${option.surname} (${option.member_number})`
                    : ''
                }
                onChange={(_event, newValue: any) =>
                  setValue('parent_id', newValue || null, { shouldValidate: true })
                }
                renderOption={(props, option) => (
                  <li {...props} key={option.id}>
                    {`${option.first_name} ${option.middle_name} ${option.surname} (${option.member_number})`}
                  </li>
                )}
              />
            </Grid>
          )}
          {!watchHedFamilyMember && (
            <Grid item xs={12} md={6}>
              <RHFAutocomplete
                options={relationList}
                fullWidth
                name="relation"
                label="Relationship With Head Of Family"
                required
                isOptionEqualToValue={(option: any, value: any) => option.id === value.id}
                // getOptionLabel={(option: any) => option?.label}
                onChange={(_event, newValue: any) =>
                  setValue('relation', newValue || null, { shouldValidate: true })
                }
                renderOption={(props, option) => (
                  <li {...props} key={option.id}>
                    {option.label}
                  </li>
                )}
              />
            </Grid>
          )}
          <Grid item xs={12} md={12}>
            <Typography variant="h6">Member Information</Typography>
          </Grid>
          {formType !== 'addSubMember' && watch('is_head_person') === 1 && (
            <Grid item xs={12} md={6}>
              <RHFTextField
                fullWidth
                name="member_number"
                type="number"
                label="Member Number"
                required
              />
            </Grid>
          )}
          <Grid item xs={12} md={6}>
            <RHFTextField fullWidth name="first_name" label="First Name" required />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFTextField fullWidth name="middle_name" label="Middle Name" required />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFAutocomplete
              options={[...surnameList].sort((a: any, b: any) => a.name.localeCompare(b.name))}
              fullWidth
              name="surname"
              label="Surname"
              required
              isOptionEqualToValue={(option: any, value: any) => option.name === value.name}
              getOptionLabel={(option: any) => option?.name || ''}
              onChange={(_event, newValue: any) =>
                setValue('surname', newValue || null, { shouldValidate: true })
              }
              renderOption={(props, option) => (
                <li {...props} key={option.id}>
                  {option.name}
                </li>
              )}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFAutocomplete
              options={[...surnameList].sort((a: any, b: any) => a.name.localeCompare(b.name))}
              fullWidth
              name="maternal_surname"
              label="Maternal Surname"
              isOptionEqualToValue={(option: any, value: any) => option.name === value.name}
              getOptionLabel={(option: any) => option?.name || ''}
              onChange={(_event, newValue: any) =>
                setValue('maternal_surname', newValue || null, { shouldValidate: true })
              }
              renderOption={(props, option) => (
                <li {...props} key={option.id}>
                  {option.name}
                </li>
              )}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems="flex-start">
              <RHFAutocomplete
                type="country"
                options={countries}
                name="country_code"
                label="Country Code"
                getOptionLabel={(option: any) => `+${option.phone}`}
                isOptionEqualToValue={(option, value) => option.phone === value?.phone}
                // value={countries.find(c => c.phone === (watch('country_code') as unknown as string)) || null}
                onChange={(_event, newValue: any) => setValue('country_code', newValue || null)}
              />
              <RHFTextField
                fullWidth
                name="mobile_number"
                label="Mobile No"
                required={watchHedFamilyMember}
                inputProps={{
                  maxLength: 10,
                  inputMode: 'numeric',
                  pattern: '[0-9]*',
                }}
              />
            </Stack>
          </Grid>
          {/* <Grid item xs={6} md={2}>
            <RHFAutocomplete
              type="country"
              options={countries}
              name="country_code"
              label="Country Code"
              required
              getOptionLabel={(option: any) => `+${option.phone}`}
              isOptionEqualToValue={(option, value) => option.phone === value?.phone}
              // value={countries.find(c => c.phone === (watch('country_code') as unknown as string)) || null}
              onChange={(_event, newValue: any) => setValue('country_code', newValue || null)}
            />
          </Grid>
          <Grid item xs={6} md={3.7} ml="16px">
            <RHFTextField fullWidth name="mobile_number" type="number" label="Mobile No" required />
          </Grid> */}
          {!watchHedFamilyMember && (
            <Grid item xs={12} md={6}>
              <RHFCheckbox
                name="show_main_number"
                onValChange={(_, checked) => setValue('show_main_number', checked ? 1 : 0)}
                checked={watch('show_main_number') === 1}
                label="This number is displayed in the head member profile"
              />
            </Grid>
          )}
          <Grid item xs={12} md={6}>
            <RHFAutocomplete
              options={maritalStatusList}
              fullWidth
              name="marital_status"
              label="Marital Status"
              isOptionEqualToValue={(option: any, value: any) => option.id === value.id}
              getOptionLabel={(option: any) => option?.label}
              onChange={(_event, newValue: any) =>
                setValue('marital_status', newValue || null, { shouldValidate: true })
              }
              renderOption={(props, option) => (
                <li {...props} key={option.id}>
                  {option.label}
                </li>
              )}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFDatePicker name="birth_date" label="Birth Date" disableFuture />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFAutocomplete
              options={bloodGroupList}
              fullWidth
              name="blood_group"
              label="Blood Group"
              isOptionEqualToValue={(option: any, value: any) => option.id === value.id}
              getOptionLabel={(option: any) => option?.label}
              onChange={(_event, newValue: any) =>
                setValue('blood_group', newValue || null, { shouldValidate: true })
              }
              renderOption={(props, option) => (
                <li {...props} key={option.id}>
                  {option.label}
                </li>
              )}
            />
          </Grid>

          <Grid item xs={12} md={6}>
            <RHFRadioGroup
              row
              name="gender"
              label="Gender"
              spacing={2}
              options={[
                {
                  label: 'Male',
                  value: 'Male',
                },
                {
                  label: 'Female',
                  value: 'Female',
                },
              ]}
            />
          </Grid>
          <Grid item xs={12} md={12}>
            <Typography variant="h6">Professional Information</Typography>
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFAutocomplete
              options={educationList}
              fullWidth
              name="education_id"
              label="Education"
              isOptionEqualToValue={(option: any, value: any) => option.id === value.id}
              getOptionLabel={(option: any) => option?.name}
              onChange={(_event, newValue: any) =>
                setValue('education_id', newValue || null, { shouldValidate: true })
              }
              renderOption={(props, option) => (
                <li {...props} key={option.id}>
                  {option.name}
                </li>
              )}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFAutocomplete
              options={occupationList}
              fullWidth
              name="occupation_id"
              label="Occupation"
              isOptionEqualToValue={(option: any, value: any) => option.id === value.id}
              getOptionLabel={(option: any) => option?.name}
              onChange={(_event, newValue: any) =>
                setValue('occupation_id', newValue || null, { shouldValidate: true })
              }
              renderOption={(props, option) => (
                <li {...props} key={option.id}>
                  {option.name}
                </li>
              )}
            />
          </Grid>
          {formType !== 'addSubMember' && watch('is_head_person') === 1 && (
            <>
              <Grid item xs={12} md={12}>
                <Typography variant="h6">Address Details</Typography>
              </Grid>
              <Grid item xs={12} md={12}>
                <RHFTextField
                  fullWidth
                  name="current_address"
                  label="Current Address"
                  rows={4}
                  multiline
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <RHFRadioGroup
                  row
                  name="self_owership"
                  label="Current House is Self Ownership / Rented?"
                  spacing={2}
                  options={[
                    {
                      label: 'Self Ownership',
                      value: 1,
                    },
                    {
                      label: 'Rented',
                      value: 0,
                    },
                  ]}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <RHFRadioGroup
                  row
                  name="house_in_village"
                  label="Have house in village?"
                  spacing={2}
                  options={[
                    {
                      label: 'Yes',
                      value: 1,
                    },
                    {
                      label: 'No',
                      value: 0,
                    },
                  ]}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <RHFRadioGroup
                  row
                  name="land_in_village"
                  label="Have land in village?"
                  spacing={2}
                  options={[
                    {
                      label: 'Yes',
                      value: 1,
                    },
                    {
                      label: 'No',
                      value: 0,
                    },
                  ]}
                />
              </Grid>

              {Number(watch('land_in_village')) === 1 && (
                <Grid item xs={12} md={6}>
                  <RHFTextField
                    fullWidth
                    name="total_lands"
                    type="number"
                    label="Total Lands (In Bigha)"
                  />
                </Grid>
              )}

              <Grid item xs={12} md={12}>
                <RHFAutocomplete
                  options={villageList}
                  fullWidth
                  name="native_village"
                  label="Native Village"
                  inputValue={inputValue}
                  onInputChange={(_, value) => setInputValue(value)}
                  ListboxComponent={ListboxComponent}
                  isOptionEqualToValue={(option: any, value: any) => option?.id === value?.id}
                  getOptionLabel={(option: any) => option?.name || ''}
                  onChange={(_, newValue: any) => {
                    setValue('native_village', newValue || null, { shouldValidate: true });
                    setValue('native_taluka', newValue?.taluka?.name || null, {
                      shouldValidate: true,
                    });
                    setValue('native_district', newValue?.district?.name || null, {
                      shouldValidate: true,
                    });
                    setInputValue('');
                  }}
                  renderOption={(props, option) => (
                    <li
                      {...props}
                      key={option.id}
                      style={{ display: 'flex', alignItems: 'center' }}
                    >
                      {option.name}
                      <ArrowRightAltIcon />
                      {option?.taluka?.name}
                      <ArrowRightAltIcon />
                      {option?.district?.name}
                    </li>
                  )}
                />
              </Grid>
            </>
          )}

          <Grid item xs={12} md={6}>
            <RHFAutocomplete
              options={STATUS}
              fullWidth
              name="is_active"
              label="Status"
              required
              isOptionEqualToValue={(option: any, value: any) => option.id === value.id}
              getOptionLabel={(option: any) => option?.label}
              onChange={(_event, newValue: any) =>
                setValue('is_active', newValue || null, { shouldValidate: true })
              }
              renderOption={(props, option) => (
                <li {...props} key={option.id}>
                  {option.label}
                </li>
              )}
            />
          </Grid>

          {formType !== 'addSubMember' && watch('is_head_person') === 1 && (
            <Grid item xs={12} md={6}>
              <RHFAutocomplete
                options={PAYMENT_MODE}
                fullWidth
                name="payment_mode"
                label="Payment Mode"
                required
                isOptionEqualToValue={(option: any, value: any) => option.id === value.id}
                getOptionLabel={(option: any) => option?.label}
                onChange={(_event, newValue: any) =>
                  setValue('payment_mode', newValue || null, { shouldValidate: true })
                }
                renderOption={(props, option) => (
                  <li {...props} key={option.id}>
                    {option.label}
                  </li>
                )}
              />
            </Grid>
          )}

          <Grid item xs={12} md={6} sx={{ display: 'flex', alignItems: 'center' }}>
            <RHFCheckbox
              name="is_verified"
              onValChange={(_, checked) => setValue('is_verified', checked ? 1 : 0)}
              checked={watch('is_verified') === 1}
              label="This member is verified"
            />
          </Grid>
        </Grid>
        <Stack direction="row" gap="15px" justifyContent="end" mt="10px">
          <Button
            variant="contained"
            sx={{ bgcolor: '#255DA7' }}
            type="submit"
            disabled={isSubmitting}
            // onClick={() => openAdddmin.onTrue()}
          >
            {formType === 'add' || formType === 'addSubMember' ? 'Add Member' : 'Edit Member'}
          </Button>
          <Button variant="outlined" onClick={() => openMemberForm.onFalse()}>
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

export default MemberForm;
