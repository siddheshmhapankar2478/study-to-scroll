import React, { useState } from 'react';
import AuthLayout from '../components/AuthLayout';
import Button from '../components/Button';
import TextField from '../components/TextField';
import type { ScreenProps } from '../navigation/types';
import { showNotConnected } from '../utils/notConnected';
import { checkEmail } from '../utils/validation';

export default function LoginScreen({ navigation }: ScreenProps<'Login'>) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  // Errors stay hidden until the first try, then update while typing.
  const [hasTried, setHasTried] = useState(false);

  const emailError = checkEmail(email);
  const passwordError = password ? undefined : 'Enter your password';

  const submit = () => {
    setHasTried(true);
    if (emailError || passwordError) return;
    showNotConnected();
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
      <Button label="Log in" onPress={submit} />
    </AuthLayout>
  );
}
