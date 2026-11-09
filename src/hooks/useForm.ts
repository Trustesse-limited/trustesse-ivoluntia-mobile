import { useCallback, useState } from 'react';

type Validators<T> = { [K in keyof T]?: (value: T[K], all: T) => string | undefined };
type Errors<T> = Partial<Record<keyof T, string>>;

/**
 * Tiny form helper (think of a light Angular FormGroup):
 * - `field(name)` returns value/onChangeText/onBlur/error to spread onto <TextField>
 * - errors only show after a field is blurred or the form is submitted
 * - `submit(fn)` validates everything and calls fn with the values if valid
 */
export function useForm<T extends Record<string, unknown>>(initial: T, validators: Validators<T>) {
  const [values, setValues] = useState<T>(initial);
  const [touched, setTouched] = useState<Partial<Record<keyof T, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [serverErrors, setServerErrors] = useState<Errors<T>>({});

  const errorFor = useCallback(
    (key: keyof T) => serverErrors[key] ?? validators[key]?.(values[key], values),
    [validators, values, serverErrors],
  );

  const setValue = useCallback(<K extends keyof T>(key: K, value: T[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    setServerErrors((e) => ({ ...e, [key]: undefined }));
  }, []);

  const field = <K extends keyof T>(key: K) => ({
    value: values[key] as unknown as string,
    onChangeText: (text: string) => setValue(key, text as T[K]),
    onBlur: () => setTouched((t) => ({ ...t, [key]: true })),
    error: touched[key] || submitted ? errorFor(key) : undefined,
  });

  const isValid = (Object.keys(values) as (keyof T)[]).every((k) => !errorFor(k));

  const submit = (fn: (values: T) => void) => () => {
    setSubmitted(true);
    if (isValid) fn(values);
  };

  return {
    values,
    setValue,
    field,
    /** Error for non-text fields (checkbox etc.), shown after submit. */
    errorAfterSubmit: (key: keyof T) => (submitted ? errorFor(key) : undefined),
    isValid,
    submit,
    /** Attach field errors returned by the API (e.g. "email already registered"). */
    setServerErrors: (errs?: Record<string, string>) => errs && setServerErrors(errs as Errors<T>),
  };
}
