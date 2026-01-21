import type { LoadingButtonProps } from '@mui/lab';

import moment from 'moment';
import { isEqual } from 'lodash';
import { useMemo, forwardRef } from 'react';

import { LoadingButton } from '@mui/lab';

// ----------------------------------------------------------------------

interface Props extends LoadingButtonProps {
  children: React.ReactNode;
  isCreate?: boolean;
}

interface ButtonRef {
  initialFormValues: any;
  currentFormValues: any;
}

const RHFSubmitButton = forwardRef<ButtonRef, Props>(
  ({ children, isCreate = false, type = 'submit', ...other }, ref) => {
    const getRefValues = () => {
      if (ref && typeof ref !== 'function' && ref.current) {
        return ref.current;
      }
      return { initialFormValues: undefined, currentFormValues: undefined };
    };

    const { initialFormValues, currentFormValues } = getRefValues();

    const shouldDisable = useMemo(() => {
      // If creating a new entry, the button should not be disabled
      if (isCreate) return false;

      // If the button is explicitly disabled, return true
      if (other?.disabled) return true;

      // If initialFormValues and currentFormValues are not provided, do not disable the button
      if (!initialFormValues && !currentFormValues) return false;

      // If initialFormValues is not provided and currentFormValues is provided, do disable the button
      if (!initialFormValues && currentFormValues) return true;

      // Compare processed current and initial form values
      return isEqual(
        processObject(currentFormValues), // Process current form values
        processObject(initialFormValues) // Process initial form values
      );
    }, [initialFormValues, currentFormValues, isCreate, other?.disabled]);

    return (
      <LoadingButton {...other} type={type} disabled={shouldDisable}>
        {children}
      </LoadingButton>
    );
  }
);

export default RHFSubmitButton;

// Function to process an object, normalizing date values and removing falsy values
export const processObject = (obj: Record<string, any>): any => {
  // Check if the input is an array
  if (Array.isArray(obj)) {
    // If the object is an array, recursively process each item
    return obj
      .map(processObject) // Process each element in the array
      .filter((item) => {
        // Filter out falsy or empty values
        if (typeof item === 'object' && !moment.isMoment(item) && !(item instanceof Date) && item) {
          // Check if the item is an object and not a moment or Date instance
          return Object.keys(item).length > 0; // Remove empty objects
        }
        // Remove falsy values (false, 0, "", null, undefined, NaN)
        return (
          item !== false &&
          item !== 0 &&
          item !== '' &&
          item !== null &&
          item !== undefined &&
          !Number.isNaN(item)
        );
      });
  }

  // Check if the input is an object and not null
  if (typeof obj === 'object' && obj !== null) {
    const processedObj: { [key: string]: any } = {};
    // Iterate over each key in the object
    Object.keys(obj).forEach((key) => {
      const value = obj[key];
      // Check if the value is a valid ISO 8601 date string
      if (moment(value, moment.ISO_8601, true).isValid()) {
        // Normalize date values to a consistent format
        processedObj[key] = moment(value).format('YYYY-MM-DDTHH:mm:ssZ');
      } else {
        // Recursively process nested objects
        processedObj[key] = processObject(value);
      }
    });

    // Filter out empty objects
    return Object.keys(processedObj)
      .filter((key) => {
        const value = processedObj[key];
        if (
          typeof value === 'object' &&
          !moment.isMoment(value) &&
          !(value instanceof Date) &&
          value
        ) {
          // Check if the value is an object and not a moment or Date instance
          return Object.keys(value).length > 0; // Remove empty objects
        }
        // Remove falsy values (false, 0, "", null, undefined, NaN)
        return (
          value !== false &&
          value !== 0 &&
          value !== '' &&
          value !== null &&
          value !== undefined &&
          !Number.isNaN(value)
        );
      })
      .reduce((acc: any, key) => {
        // Rebuild the object with cleaned values
        acc[key] = processedObj[key];
        return acc;
      }, {});
  }

  // Return the value itself if it's not an object or array
  return obj;
};
