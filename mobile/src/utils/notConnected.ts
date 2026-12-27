import { Alert } from 'react-native';

// TODO: send the email and password to the backend once it has login and sign up.
export const showNotConnected = () =>
  Alert.alert('Not connected yet', 'The form is valid, but the server cannot do this yet.');
