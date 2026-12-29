import { FormEvent, useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthField } from '@/features/auth/AuthField.tsx';
import { PasswordRulesText } from '@/features/auth/PasswordRulesText.tsx';
import { FormDialog } from '@/features/views/components/shared/form-dialog.tsx';
import { useChangePassword } from './useChangePassword.ts';
import './ChangePasswordDialog.css';

interface ChangePasswordDialogProps {
  username: string;
  onClose: () => void;
}

export const ChangePasswordDialog = ({
  username,
  onClose,
}: Readonly<ChangePasswordDialogProps>) => {
  const { change, rejection, isChanging } = useChangePassword(username, onClose);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showsRules, setShowsRules] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const rejected = await change(currentPassword, newPassword);
    if (rejected?.kind === 'password' && rejected.breaksRules) setShowsRules(true);
  };

  return (
    <FormDialog
      title="Change password"
      description="You'll be signed out on your other devices."
      submitLabel={isChanging ? 'Changing password…' : 'Change password'}
      canSubmit={currentPassword !== '' && newPassword !== '' && !isChanging}
      action={
        <Link to="/password-reset" className="change-password-forgot">
          Forgot your password?
        </Link>
      }
      hasChanges={currentPassword !== '' || newPassword !== ''}
      onSubmit={handleSubmit}
      onClose={onClose}
    >
      <AuthField
        label="Current password"
        type="password"
        value={currentPassword}
        onChange={setCurrentPassword}
        autoComplete="current-password"
        error={rejection?.kind === 'current-password' ? rejection.text : undefined}
      />
      <AuthField
        label="New password"
        type="password"
        value={newPassword}
        onChange={setNewPassword}
        autoComplete="new-password"
        error={rejection?.kind === 'password' ? rejection.text : undefined}
        rules={{
          text: <PasswordRulesText password={newPassword} />,
          isOpen: showsRules,
          onToggle: () => setShowsRules(!showsRules),
        }}
      />
      {rejection?.kind === 'failure' && (
        <p className="form-error" role="alert">
          {rejection.text}
        </p>
      )}
    </FormDialog>
  );
};
