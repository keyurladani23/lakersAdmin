import * as yup from 'yup';
import { useState } from 'react';
import { useSnackbar } from 'notistack';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import { addDistrictApi } from 'src/api/location';

import { Done, Clear, AddCircleOutline } from '@mui/icons-material';
import { Box, Grid, Stack, Button, TextField, IconButton, DialogTitle } from '@mui/material';

import { useBoolean } from 'src/hooks/use-boolean';

import { FORM_VALIDATION } from 'src/utils/constants';

import { Iconify } from 'src/components/iconify';
import FormProvider, { RHFTextField, RHFAutocomplete } from 'src/components/hook-form';

import ActionNote from '../note';

interface Type {
  fetchDistrictList: any;
  openDistrictForm: any;
}

const statusOptions = [
  { id: '1', label: 'Active' },
  { id: '0', label: 'Inactive' },
];

interface Village {
  name: string;
  status: number;
}

interface Taluka {
  name: string;
  villages: Village[];
}

const CreateDistrict = ({ fetchDistrictList, openDistrictForm }: Type) => {
  const { enqueueSnackbar } = useSnackbar();
  const openNoteForm = useBoolean();
  const [villageInputs, setVillageInputs] = useState<string[]>(['']);
  const [villageErrors, setVillageErrors] = useState<string[]>(['']);
  const [editingVillage, setEditingVillage] = useState<{
    talukaIndex: number;
    villageIndex: number | null;
    isEditing: boolean;
  } | null>(null);

  const validationSchema = yup.object().shape({
    name: yup.string().required(FORM_VALIDATION.REQUIRED.DISTRICT_NAME),
    is_active: yup.object().required(FORM_VALIDATION.REQUIRED.STATUS),
    talukas: yup.array().of(
      yup.object().shape({
        name: yup.string().required(FORM_VALIDATION.REQUIRED.TALUKA_NAME),
        villages: yup
          .array()
          .of(
            yup.object().shape({
              name: yup.string().required(FORM_VALIDATION.REQUIRED.VILLAGE_NAME),
            })
          )
          .min(1, FORM_VALIDATION.REQUIRED.MIN_ONE_VILLAGE),
      })
    ),
  });

  const methods = useForm({
    resolver: yupResolver(validationSchema),
    defaultValues: {
      name: '',
      is_active: { id: 1, label: 'Active' },
      talukas: [{ name: '', villages: [] }],
    },
  });

  const {
    handleSubmit,
    formState: { isSubmitting },
    setValue,
    getValues,
  } = methods;

  const handleAddTaluka = () => {
    const newTalukas = [...(getValues('talukas') ?? []), { name: '', villages: [] }];
    setValue('talukas', newTalukas);
    setVillageInputs((prev) => [...prev, '']);
    setVillageErrors((prev) => [...prev, '']);
    setEditingVillage(null);
  };

  const handleRemoveTaluka = (talukaIndex: number) => {
    const newTalukas = [...(getValues('talukas') ?? [])];
    newTalukas.splice(talukaIndex, 1);
    setValue('talukas', newTalukas);
    setVillageInputs((prev) => prev.filter((_, i) => i !== talukaIndex));
    setVillageErrors((prev) => prev.filter((_, i) => i !== talukaIndex));
  };

  const handleAddOrUpdateVillage = (talukaIndex: number) => {
    const name = villageInputs[talukaIndex]?.trim();
    const updatedErrors = [...villageErrors];

    if (!name) {
      updatedErrors[talukaIndex] = 'Please enter a village name';
      setVillageErrors(updatedErrors);
      return;
    }

    const talukasList = [...(getValues('talukas') ?? [])];
    const villages = talukasList[talukaIndex].villages ?? [];

    const existingNames = villages.map((v) => v.name.toLowerCase());
    const isDuplicate = editingVillage?.isEditing
      ? existingNames.some((v, i) => v === name.toLowerCase() && i !== editingVillage.villageIndex)
      : existingNames.includes(name.toLowerCase());

    if (isDuplicate) {
      updatedErrors[talukaIndex] = 'Village already exists in the list';
      setVillageErrors(updatedErrors);
      return;
    }

    updatedErrors[talukaIndex] = '';
    setVillageErrors(updatedErrors);

    if (editingVillage?.isEditing && editingVillage.villageIndex !== null) {
      if (villages[editingVillage.villageIndex]) {
        villages[editingVillage.villageIndex].name = name;
      }
    } else {
      villages.push({ name });
    }

    talukasList[talukaIndex].villages = villages;

    setValue('talukas', talukasList);

    setVillageInputs((prev) => {
      const updated = [...prev];
      updated[talukaIndex] = '';
      return updated;
    });

    setEditingVillage(null);
  };

  const handleStartEditVillage = (talukaIndex: number, villageIndex: number) => {
    const village = getValues(`talukas.${talukaIndex}.villages.${villageIndex}`);
    setVillageInputs((prev) => {
      const updated = [...prev];
      updated[talukaIndex] = village.name;
      return updated;
    });
    setEditingVillage({ talukaIndex, villageIndex, isEditing: true });
  };

  const handleRemoveVillage = (talukaIndex: number, villageIndex: number) => {
    const talukasList = [...(getValues('talukas') ?? [])];

    if (!talukasList[talukaIndex]) return;

    const updatedVillages = [...(talukasList[talukaIndex].villages ?? [])];
    updatedVillages.splice(villageIndex, 1); // Remove the village

    talukasList[talukaIndex] = {
      ...talukasList[talukaIndex],
      villages: updatedVillages,
    };

    setValue('talukas', talukasList, {
      shouldDirty: true,
      shouldValidate: true,
    });

    if (
      editingVillage &&
      editingVillage.talukaIndex === talukaIndex &&
      editingVillage.villageIndex === villageIndex
    ) {
      setEditingVillage(null);
    }

    setVillageInputs((prev) => {
      const updated = [...prev];
      updated[talukaIndex] = '';
      return updated;
    });

    setVillageErrors((prev) => {
      const updated = [...prev];
      updated[talukaIndex] = '';
      return updated;
    });
  };

  const onSubmit = handleSubmit(async (data: any) => {
    let hasError = false;
    const newErrors = [...villageErrors];

    data.talukas.forEach((taluka: Taluka, index: number) => {
      if (!taluka.villages || taluka.villages.length === 0) {
        newErrors[index] = 'Please add at least one village';
        hasError = true;
      }
    });

    if (hasError) {
      setVillageErrors(newErrors);
      return;
    }

    try {
      // if (!data?.note || data.note === '') {
      //   openNoteForm.onTrue();
      //   return;
      // }
      const districtData = {
        note: data?.note,
        name: data.name,
        is_active: +data.is_active.id,
        talukas: data.talukas.map((taluka: Taluka) => ({
          name: taluka.name,
          villages: taluka.villages.map((v: Village) => ({ name: v.name })),
        })),
      };

      const response = await addDistrictApi({ districtData });
      if (response?.status === 200) {
        fetchDistrictList();
        openDistrictForm.onFalse();
        openNoteForm.onFalse();
        enqueueSnackbar(response.data.message, { variant: 'success' });
      } else {
        throw new Error(response?.data?.message || 'Failed to add district');
      }
    } catch (error: any) {
      enqueueSnackbar(error.message, { variant: 'error' });
    }
  });

  return (
    <>
      <FormProvider methods={methods} onSubmit={onSubmit}>
        <Grid container spacing={3} sx={{ p: 1 }}>
          <Grid item xs={12} md={6}>
            <RHFTextField fullWidth name="name" label="District Name" required />
          </Grid>
          <Grid item xs={12} md={6}>
            <RHFAutocomplete
              fullWidth
              name="is_active"
              label="Status"
              options={statusOptions}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              getOptionLabel={(option: any) => option.label}
              onChange={(event, newValue: any) => setValue('is_active', newValue || '')}
              required
            />
          </Grid>
        </Grid>

        {getValues('talukas')?.map((taluka: any, talukaIndex: number) => (
          <Box key={talukaIndex} sx={{ border: '1px solid #ddd', borderRadius: 1, m: 1 }}>
            <DialogTitle sx={{ mb: 2, color: '#1c252e' }}>
              <Stack direction="row" justifyContent="space-between">
                Taluka {talukaIndex + 1}
                {(getValues('talukas')?.length ?? 0) > 1 && (
                  <IconButton onClick={() => handleRemoveTaluka(talukaIndex)}>
                    <Iconify icon="akar-icons:cross" />
                  </IconButton>
                )}
              </Stack>
            </DialogTitle>

            <Box sx={{ px: 3, mb: 2 }}>
              <RHFTextField
                name={`talukas.${talukaIndex}.name`}
                label="Taluka Name"
                fullWidth
                required
              />
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1.5, px: 3 }}>
              <TextField
                fullWidth
                label={editingVillage?.isEditing ? 'Edit Village' : 'Add Village'}
                value={villageInputs[talukaIndex] || ''}
                onChange={(e) =>
                  setVillageInputs((prev) => {
                    const updated = [...prev];
                    updated[talukaIndex] = e.target.value;
                    return updated;
                  })
                }
                error={Boolean(villageErrors[talukaIndex])}
                helperText={villageErrors[talukaIndex] || ''}
              />
              <IconButton onClick={() => handleAddOrUpdateVillage(talukaIndex)}>
                {editingVillage?.isEditing ? <Done /> : <AddCircleOutline />}
              </IconButton>
            </Box>

            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, px: 3, pb: 2 }}>
              {taluka.villages.map((village: any, villageIndex: number) => (
                <Box
                  key={villageIndex}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    bgcolor: '#f0f0f0',
                    px: 1.5,
                    py: 0.5,
                    borderRadius: 1,
                  }}
                >
                  <Button onClick={() => handleStartEditVillage(talukaIndex, villageIndex)}>
                    {village.name}
                  </Button>
                  <IconButton
                    size="small"
                    onClick={() => handleRemoveVillage(talukaIndex, villageIndex)}
                  >
                    <Clear fontSize="small" />
                  </IconButton>
                </Box>
              ))}
            </Box>
          </Box>
        ))}

        <Box sx={{ display: 'flex', justifyContent: 'flex-start', mt: 2, p: 1 }}>
          <Button
            onClick={handleAddTaluka}
            variant="outlined"
            sx={{ textTransform: 'none' }}
            startIcon={<AddCircleOutline />}
          >
            Add Taluka
          </Button>
        </Box>

        <Stack direction="row" gap="15px" justifyContent="end" mt="10px">
          <Button
            variant="contained"
            sx={{ bgcolor: '#255DA7' }}
            type="submit"
            disabled={isSubmitting}
          >
            Add District
          </Button>
          <Button variant="outlined" onClick={() => openDistrictForm.onFalse()}>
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

export default CreateDistrict;
