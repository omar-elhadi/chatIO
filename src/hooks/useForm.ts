import { useState, useCallback } from 'react';

interface FormErrors {
  [key: string]: string;
}

export interface FormState<T> {
  values: T;
  errors: FormErrors;
  touched: { [key: string]: boolean };
  isSubmitting: boolean;
}

export const useForm = <T extends Record<string, any>>(
  initialValues: T,
  onSubmit: (values: T) => Promise<void> | void,
  validate?: (values: T) => FormErrors
) => {
  const [state, setState] = useState<FormState<T>>({
    values: initialValues,
    errors: {},
    touched: {},
    isSubmitting: false,
  });

  const setFieldValue = useCallback(
    (name: keyof T, value: any) => {
      setState((prev) => ({
        ...prev,
        values: {
          ...prev.values,
          [name]: value,
        },
      }));
    },
    []
  );

  const setFieldTouched = useCallback(
    (name: string, touched: boolean = true) => {
      setState((prev) => ({
        ...prev,
        touched: {
          ...prev.touched,
          [name]: touched,
        },
      }));
    },
    []
  );

  const handleChange = useCallback(
    (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >
    ) => {
      const { name, value, type } = e.target as HTMLInputElement;
      const fieldValue = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;

      setState((prev) => ({
        ...prev,
        values: {
          ...prev.values,
          [name]: fieldValue,
        },
      }));
    },
    []
  );

  const handleBlur = useCallback(
    (
      e: React.FocusEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >
    ) => {
      const { name } = e.target;
      setFieldTouched(name, true);
    },
    [setFieldTouched]
  );

  const handleSubmit = useCallback(
    async (e: React.FormEvent<HTMLFormElement>) => {
      e.preventDefault();

      // Run validation if provided
      let validationErrors: FormErrors = {};
      if (validate) {
        validationErrors = validate(state.values);
      }

      if (Object.keys(validationErrors).length > 0) {
        setState((prev) => ({
          ...prev,
          errors: validationErrors,
          touched: Object.keys(state.values).reduce(
            (acc, key) => ({ ...acc, [key]: true }),
            {}
          ),
        }));
        return;
      }

      setState((prev) => ({
        ...prev,
        isSubmitting: true,
        errors: {},
      }));

      try {
        await onSubmit(state.values);
        setState((prev) => ({
          ...prev,
          isSubmitting: false,
        }));
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : 'An error occurred';
        setState((prev) => ({
          ...prev,
          isSubmitting: false,
          errors: { submit: errorMessage },
        }));
      }
    },
    [state.values, validate, onSubmit]
  );

  const reset = useCallback(() => {
    setState({
      values: initialValues,
      errors: {},
      touched: {},
      isSubmitting: false,
    });
  }, [initialValues]);

  return {
    values: state.values,
    errors: state.errors,
    touched: state.touched,
    isSubmitting: state.isSubmitting,
    handleChange,
    handleBlur,
    handleSubmit,
    setFieldValue,
    setFieldTouched,
    reset,
  };
};
