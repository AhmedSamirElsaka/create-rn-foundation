import { useField } from 'formik';
import { Input, type InputProps } from './Input';

type FormikInputProps = Omit<InputProps, 'value' | 'onChangeText'> & {
  name: string;
};

export function FormikInput({ name, error, onBlur, ...props }: FormikInputProps) {
  const [field, meta, helpers] = useField<string>(name);
  const showError =
    error ?? (meta.touched && meta.error ? String(meta.error) : undefined);

  return (
    <Input
      {...props}
      value={field.value}
      error={showError}
      onChangeText={helpers.setValue}
      onBlur={event => {
        helpers.setTouched(true);
        onBlur?.(event);
      }}
    />
  );
}
