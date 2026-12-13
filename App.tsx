import React from 'react';
import {StatusBar} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {Provider} from 'react-redux';
import {COLORS} from './src/domain';
import {AppNavigator} from './src/navigation';
import {store} from './src/store';

export function App(): React.JSX.Element {
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
        <AppNavigator />
      </SafeAreaProvider>
    </Provider>
  );
}

export default App;
