/* eslint-disable react/no-unstable-nested-components */
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Folder, Home, Settings, SquarePlay } from 'lucide-react-native';
import { HomeScreen } from '../screens/HomeScreen';
import { FoldersScreen } from '../screens/FoldersScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import ShortsScreen from '../screens/ShortsScreen';

const Tab = createBottomTabNavigator();

export const TabNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#0F0F0F',
          borderTopColor: 'rgba(255,255,255,0.08)',
          borderTopWidth: 1,
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarActiveTintColor: '#FFFFFF',
        tabBarInactiveTintColor: '#888888',
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <Home
              size={22}
              color={focused ? '#FF0000' : color}
              strokeWidth={focused ? 2.4 : 2}
            />
          ),
        }}
      />

      <Tab.Screen
        name="Shorts"
        component={ShortsScreen}
        options={{
          tabBarLabel: 'Shorts',
          tabBarIcon: ({ color, focused }) => (
            <SquarePlay
              size={22}
              color={focused ? '#FF0000' : color}
              strokeWidth={focused ? 2.4 : 2}
            />
          ),
        }}
      />

      <Tab.Screen
        name="Folders"
        component={FoldersScreen}
        options={{
          tabBarLabel: 'Folder',
          tabBarIcon: ({ color, focused }) => (
            <Folder
              size={22}
              color={focused ? '#FF0000' : color}
              strokeWidth={focused ? 2.4 : 2}
            />
          ),
        }}
      />

      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarLabel: 'Settings',
          tabBarIcon: ({ color, focused }) => (
            <Settings
              size={22}
              color={focused ? '#FF0000' : color}
              strokeWidth={focused ? 2.4 : 2}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
};
