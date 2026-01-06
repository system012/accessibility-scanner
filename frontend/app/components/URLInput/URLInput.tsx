import { Controller, type Control, type RegisterOptions } from 'react-hook-form';
import {
  Field,
  Input,
  IconButton,
  Group,
} from '@chakra-ui/react';
import { MdDelete } from 'react-icons/md';

interface URLInputProps {
  name: string;
  control: Control<any>;
  onRemove?: () => void;
  showRemove: boolean;
  placeholder?: string;
  isDisabled?: boolean;
  rules?: RegisterOptions;
}

export const URLInput = ({
  name,
  control,
  onRemove,
  showRemove,
  placeholder = 'https://example.com',
  isDisabled = false,
  rules,
}: URLInputProps) => {
  return (
    <Controller
      name={name}
      control={control}
      rules={rules}
      render={({ field, fieldState }) => (
        <Field.Root invalid={!!fieldState.error}>
          <Group width={{ base: '100%', md: 'auto' }} align="center">
            <Input
              {...field}
              placeholder={placeholder}
              disabled={isDisabled}
              aria-label="URL input"
              type="url"
              size="lg"
              borderRadius="md"
              _focus={{
                borderColor: 'blue.500',
                boxShadow: '0 0 0 1px var(--chakra-colors-blue-500)',
              }}
              _invalid={{
                borderColor: 'red.500',
                boxShadow: '0 0 0 1px var(--chakra-colors-red-500)',
              }}
            />
            {showRemove && onRemove && (
              <IconButton
                aria-label="Remove URL"
                onClick={onRemove}
                variant="outline"
                colorPalette="red"
                size="lg"
                borderRadius="md"
                _hover={{
                  bg: 'red.50',
                  transform: 'scale(1.05)',
                }}
                transition="all 0.2s"
              >
                <MdDelete />
              </IconButton>
            )}
          </Group>
          {fieldState.error && (
            <Field.ErrorText fontSize="sm" mt={1}>
              {fieldState.error.message}
            </Field.ErrorText>
          )}
        </Field.Root>
      )}
    />
  );
};
