import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import SplashScreen from '../screens/onboarding/SplashScreen';
import OnboardingScreen1 from '../screens/onboarding/OnboardingScreen1';
import OnboardingScreen2 from '../screens/onboarding/OnboardingScreen2';
import OnboardingScreen3 from '../screens/onboarding/OnboardingScreen3';
import LoginScreen from '../screens/auth/LoginScreen';
import TravellerRegistrationScreen from '../screens/auth/TravellerRegistrationScreen';
import TravellerProfileSetup from '../screens/auth/TravellerProfileSetup';
import AdminDashboardScreen from '../screens/admin/AdminDashboardScreen';
import GuideVerificationScreen from '../screens/admin/GuideVerificationScreen';
import GuideRegistrationScreen from '../screens/auth/GuideRegistrationScreen';

export type RootStackParamList = {
  Splash: undefined;
  Onboarding1: undefined;
  Onboarding2: undefined;
  Onboarding3: undefined;
  Login: undefined;
  TravellerRegistration: undefined;
  TravellerProfileSetup: {
    name: string;
    email: string;
    phone: string;
    password: string;
  };
  AdminDashboard: undefined;
  GuideVerification: undefined;
  GuideRegistration:
    | {
        name?: string;
        email?: string;
        phone?: string;
        password?: string;
      }
    | undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Onboarding1" component={OnboardingScreen1} />
        <Stack.Screen name="Onboarding2" component={OnboardingScreen2} />
        <Stack.Screen name="Onboarding3" component={OnboardingScreen3} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen
          name="TravellerRegistration"
          component={TravellerRegistrationScreen}
        />
        <Stack.Screen
          name="TravellerProfileSetup"
          component={TravellerProfileSetup}
        />
        <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} />
        <Stack.Screen
          name="GuideVerification"
          component={GuideVerificationScreen}
        />
        <Stack.Screen
          name="GuideRegistration"
          component={GuideRegistrationScreen}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
