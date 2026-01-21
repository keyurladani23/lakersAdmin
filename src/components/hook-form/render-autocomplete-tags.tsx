import type { AutocompleteRenderGetTagProps } from '@mui/material';

import React from 'react';

import { Chip } from '@mui/material';

export type RenderAutocompleteTagsProps = {
  selected: {
    id: string;
    label: string;
  }[];
  getTagProps: AutocompleteRenderGetTagProps;
  threshold: number;
};

const RenderAutocompleteTags = ({
  getTagProps,
  selected,
  threshold,
}: RenderAutocompleteTagsProps) =>
  selected.length <= threshold ? (
    selected.map((option, index) => (
      <Chip
        {...getTagProps({ index })}
        key={option.id}
        label={option.label}
        size="small"
        color="primary"
        variant="outlined"
      />
    ))
  ) : (
    <>
      {selected.slice(0, threshold).map((option, index) => (
        <Chip
          {...getTagProps({ index })}
          key={option.id}
          label={option.label}
          size="small"
          color="primary"
          variant="outlined"
        />
      ))}

      <Chip
        {...getTagProps({ index: selected.length - 1 })}
        key={selected[selected.length - 1].id}
        label={`...+${selected.length - threshold}`}
        size="small"
        color="primary"
        variant="outlined"
      />
    </>
  );

export default RenderAutocompleteTags;
