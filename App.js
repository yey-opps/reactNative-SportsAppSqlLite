import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { initDB } from './database';

// Import screens
import RegisterScreen from './RegisterScreen';
import LoginScreen from './LoginScreen';
import PlanningScreen from './PlanningScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  useEffect(() => {
    // Initialize database when app starts
    const setupDatabase = async () => {
      await initDB();
      console.log('Database initialized');
    };
    
    setupDatabase();
  }, []);

  return (
    <NavigationContainer>
      <Stack.Navigator 
        initialRouteName="Login"
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="Planning" component={PlanningScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
