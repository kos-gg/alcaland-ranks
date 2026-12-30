import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch } from '@/app/hooks.ts';
import { setTokens } from '@/app/authSlice.ts';
import { login } from '@/features/auth/authApi.ts';
import { useToast } from '@/shared/components/toaster/toast.ts';
import { changePassword } from './accountApi.ts';
import { ChangeRejection, changeRejection } from './model/change-rejection.ts';

export const useChangePassword = (username: string, onChanged: () => void) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { showInfo } = useToast();
  const [rejection, setRejection] = useState<ChangeRejection>();
  const [isChanging, setIsChanging] = useState(false);

  const signBackIn = async (newPassword: string) => {
    try {
      dispatch(setTokens(await login(username, newPassword)));
      showInfo('Password changed');
      onChanged();
    } catch {
      navigate('/login', { state: { from: '/account', isPasswordChanged: true } });
    }
  };

  const change = async (
    currentPassword: string,
    newPassword: string,
  ): Promise<ChangeRejection | undefined> => {
    setRejection(undefined);
    setIsChanging(true);
    try {
      await changePassword(currentPassword, newPassword);
    } catch (err) {
      const rejected = changeRejection(err, newPassword);
      setRejection(rejected);
      setIsChanging(false);
      return rejected;
    }
    await signBackIn(newPassword);
  };

  return { change, rejection, isChanging };
};
