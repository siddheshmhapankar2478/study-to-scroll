import React, { useState } from 'react';
import AuthLayout from '../components/AuthLayout';
import Button from '../components/Button';
import TextField from '../components/TextField';
import type { ScreenProps } from '../navigation/types';
import { setSnackbar } from '../redux/slices/utilsSlice';
import { useAppDispatch } from '../redux/store';
import { register } from '../utils/api';
import { checkEmail, checkNewPassword, MIN_PASSWORD_LENGTH } from '../utils/validation';

export default function SignUpScreen({ navigation }: ScreenProps<'SignUp'>) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [hasTried, setHasTried] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const dispatch = useAppDispatch();

  const emailError = checkEmail(email);
  const passwordError = checkNewPassword(password);
  const confirmationError = confirmation === password ? undefined : 'Passwords do not match';

  // Returns to Login if it is open underneath, otherwise swaps this screen for it.
  const goToLogin = () => navigation.popTo('Login');

  const submit = async () => {
    setHasTried(true);
    if (emailError || passwordError || confirmationError) return;
    if (isSending) return;

    setIsSending(true);
    try {
      await register(email.trim(), password);
      dispatch(setSnackbar({ message: 'Account created. Log in to continue.', type: 'success' }));
      goToLogin();
    } catch (error) {
      dispatch(setSnackbar({ message: (error as Error).message, type: 'error' }));
    } finally {
      setIsSending(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Study first, then scroll"
      switchText="Already have an account?"
      switchLabel="Log in"
      onSwitch={goToLogin}
      onBack={navigation.goBack}
    >
      <TextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        error={hasTried ? emailError : undefined}
        keyboardType="email-address"
        autoComplete="email"
        placeholder="you@example.com"
      />
      <TextField
        label="Password"
        value={password}
        onChangeText={setPassword}
        error={hasTried ? passwordError : undefined}
        isPassword
        autoComplete="new-password"
        placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
      />
      <TextField
        label="Confirm password"
        value={confirmation}
        onChangeText={setConfirmation}
        error={hasTried ? confirmationError : undefined}
        isPassword
        autoComplete="new-password"
        onSubmitEditing={submit}
      />
      <Button label={isSending ? 'Signing up…' : 'Sign up'} onPress={submit} disabled={isSending} />
    </AuthLayout>
  );
}
