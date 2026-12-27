import React, { useState } from 'react';
import AuthLayout from '../components/AuthLayout';
import Button from '../components/Button';
import TextField from '../components/TextField';
import type { ScreenProps } from '../navigation/types';
import { setSession } from '../redux/slices/userSlice';
import { setSnackbar } from '../redux/slices/utilsSlice';
import { useAppDispatch } from '../redux/store';
import { login } from '../utils/api';
import { saveLogin } from '../utils/savedLogin';
import { checkEmail } from '../utils/validation';

export default function LoginScreen({ navigation }: ScreenProps<'Login'>) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  // Errors stay hidden until the first try, then update while typing.
  const [hasTried, setHasTried] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const dispatch = useAppDispatch();

  const emailError = checkEmail(email);
  const passwordError = password ? undefined : 'Enter your password';

  const submit = async () => {
    setHasTried(true);
    if (emailError || passwordError) return;
    if (isSending) return;

    setIsSending(true);
    try {
      const result = await login(email.trim(), password);
      await saveLogin(result);
      // Saving the user makes Navigation open Permissions or Dashboard.
      dispatch(setSession({ user: result.user, token: result.token }));
      dispatch(setSnackbar({ message: `Logged in as ${result.user.email}`, type: 'success' }));
    } catch (error) {
      dispatch(setSnackbar({ message: (error as Error).message, type: 'error' }));
    } finally {
      setIsSending(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in to Study to Scroll"
      switchText="New here?"
      switchLabel="Sign up"
      onSwitch={() => navigation.navigate('SignUp')}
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
        autoComplete="current-password"
        onSubmitEditing={submit}
      />
      <Button label={isSending ? 'Logging in…' : 'Log in'} onPress={submit} disabled={isSending} />
    </AuthLayout>
  );
}
