import { useEffect } from 'react';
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

  const fontsReady = fontsLoaded || !!fontError;

  // ✅ Le splash se ferme dès que les polices sont prêtes (ou en erreur),
  // SANS attendre un onLayout qui peut ne jamais arriver (bug du lancement
  // « bloqué jusqu'à réduction en fenêtre flottante »).
  useEffect(() => {
    if (fontsReady) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsReady]);

  // 🛟 Filet de sécurité : on ne reste JAMAIS bloqué sur l'écran de
  // chargement, même si les polices ne se chargent pas.
  useEffect(() => {
    const timer = setTimeout(() => {
      SplashScreen.hideAsync().catch(() => {});
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  if (!fontsReady) {
    return <View style={{ flex: 1, backgroundColor: colors.backgroundDeep }} />;
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.backgroundDeep }}>
      <StatusBar barStyle="light-content" backgroundColor={colors.backgroundDeep} />
      <AppNavigator />
    </View>
  );
}
