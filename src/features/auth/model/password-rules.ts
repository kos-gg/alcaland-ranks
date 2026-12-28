export interface PasswordRules {
  isLong: boolean;
  hasEight: boolean;
  hasNumber: boolean;
  hasLowercase: boolean;
}

export const passwordRules = (password: string): PasswordRules => ({
  isLong: password.length >= 15,
  hasEight: password.length >= 8,
  hasNumber: /[0-9]/.test(password),
  hasLowercase: /[a-z]/.test(password),
});

export const meetsPasswordRules = (password: string): boolean => {
  const { isLong, hasEight, hasNumber, hasLowercase } = passwordRules(password);
  return isLong || (hasEight && hasNumber && hasLowercase);
};
