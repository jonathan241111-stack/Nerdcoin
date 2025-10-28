import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { CryptoProvider } from './context/CryptoContext';
import TradingView from './src/screens/TradingView';
import Analysis from './src/screens/Analysis';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <CryptoProvider>
        <Stack.Navigator>
          <Stack.Screen 
            name="TradingView" 
            component={TradingView}
            options={{ title: 'Crypto Trading' }}
          />
          <Stack.Screen 
            name="Analysis" 
            component={Analysis}
            options={{ title: 'Market Analysis' }}
          />
        </Stack.Navigator>
      </CryptoProvider>
    </NavigationContainer>
  );
}