export function isPasswordStrongEnough(value: string) {
  return (
    value.length >= 8 &&
    /[a-z]/.test(value) &&
    /[A-Z]/.test(value) &&
    /[0-9]/.test(value) &&
    /[-#!$@£%^&*()_+|~=`{}\[\]:";'<>?,.\/\\ ]/.test(value)
  );
}
