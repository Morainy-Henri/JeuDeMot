import { useEffect, useState } from 'react';
import { View, StatusBar } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts, BricolageGrotesque_700Bold, BricolageGrotesque_800ExtraBold } from '@expo-google-fonts/bricolage-grotesque';
import { Outfit_400Regular, Outfit_500Medium, Outfit_600SemiBold, Outfit_700Bold, Outfit_800ExtraBold } from '@expo-google-fonts/outfit';
import AppNavigator from './src/shared/navigation/AppNavigator';
import { colors } from './src/shared/styles/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    BricolageGrotesque_700Bold,
    BricolageGrotesque_800ExtraBold,
    Outfit_400Regular,
    Outfit_500Medium,
    Outfit_600SemiBold,
    Outfit_700Bold,
    Outfit_800ExtraBold,
  });

  // 🛟 Filet de sécurité : après 2,5 s on AFFICHE l'app quoi qu'il arrive
  // (polices non chargées, bug de layout, etc.) — jamais bloqué sur l'accueil.
  const [forceShow, setForceShow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setForceShow(true), 2500);
    return () => clearTimeout(timer);
  }, []);

  const fontsReady = fontsLoaded || !!fontError || forceShow;

  // ✅ Le splash se ferme dès que l'app est prête, SANS attendre un onLayout
  // qui peut ne jamais arriver (bug du lancement « bloqué jusqu'à réduction
  // en fenêtre flottante »).
  useEffect(() => {
    if (fontsReady) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsReady]);

  if (!fontsReady) {
    return <View style={{ flex: 1, backgroundColor: '#1A080B' }} />;
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#1A080B' }}>
      <StatusBar barStyle="light-content" backgroundColor="#1A080B" />
      <AppNavigator />
    </View>
  );
}
