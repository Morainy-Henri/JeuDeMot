import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import HomeScreen from '../screens/HomeScreen';
import GameSelectionScreen from '../screens/GameSelectionScreen';
import DuelDeMotsGame from '../../games/duel-de-mots/screens/GameScreen';
import RoleSelectionScreen from '../../games/duel-de-mots/screens/RoleSelectionScreen';
import HostQRScreen from '../../games/duel-de-mots/screens/HostQRScreen';
import QRScanScreen from '../../games/duel-de-mots/screens/QRScanScreen';
import LobbyScreen from '../../games/duel-de-mots/screens/LobbyScreen';
import ChooseWordScreen from '../../games/duel-de-mots/screens/ChooseWordScreen';
import PlayGameScreen from '../../games/duel-de-mots/screens/PlayGameScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerStyle: { backgroundColor: '#3B82F6' },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
            fontSize: 18,
          },
          headerShadowVisible: false,
        }}
      >
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="GameSelection"
          component={GameSelectionScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="DuelDeMots"
          component={DuelDeMotsGame}
          options={{ title: 'Duel de Mots - Test' }}
        />
        <Stack.Screen
          name="RoleSelection"
          component={RoleSelectionScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="HostQR"
          component={HostQRScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="QRScan"
          component={QRScanScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Lobby"
          component={LobbyScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="ChooseWord"
          component={ChooseWordScreen}
          options={{ headerShown: false }}
        />

        {/* ✅ Header React Nav caché sur PlayGame → header custom géré dans le screen */}
        <Stack.Screen
          name="PlayGame"
          component={PlayGameScreen}
          options={{
            headerShown: false,
            headerLeft: () => null,
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}