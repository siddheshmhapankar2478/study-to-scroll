import React from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Provider } from 'react-redux';
import Snackbar from './src/components/Snackbar';
import Navigation from './src/navigation/Navigation';
import { store } from './src/redux/store';

export default function App() {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <StatusBar barStyle="light-content" />
        <Navigation />
        <Snackbar />
      </SafeAreaProvider>
    </Provider>
  );
}
