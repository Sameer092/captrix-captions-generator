import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import colors from '@colors';
import { Bold } from '@fonts';
import Home from '@routes/Main/Home';
import Record from '@routes/Main/Record';
import Upload from '@routes/Main/Upload';
import CaptionRange from '@routes/Main/CaptionRange';
import Processing from '@routes/Main/Processing';
import Editor from '@routes/Main/Editor';
import Preview from '@routes/Main/Preview';
import Style from '@routes/Main/Style';
import Export from '@routes/Main/Export';
import Profile from '@routes/Main/Profile';

const Stack = createNativeStackNavigator();

function MainStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.background },
        headerShadowVisible: false,
        headerTintColor: colors.txtPrimary,
        headerTitleStyle: { color: colors.txtPrimary, fontFamily: Bold },
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <Stack.Screen name="Home" component={Home} options={{ headerShown: false }} />
      <Stack.Screen name="Record" component={Record} options={{ title: 'Record' }} />
      <Stack.Screen name="Upload" component={Upload} options={{ title: 'Upload' }} />
      <Stack.Screen name="CaptionRange" component={CaptionRange} options={{ title: 'Caption Window' }} />
      <Stack.Screen
        name="Processing"
        component={Processing}
        options={{ headerShown: false, gestureEnabled: false }}
      />
      <Stack.Screen name="Editor" component={Editor} options={{ title: 'Edit Captions' }} />
      <Stack.Screen name="Preview" component={Preview} options={{ title: 'Preview' }} />
      <Stack.Screen name="Style" component={Style} options={{ title: 'Caption Style' }} />
      <Stack.Screen name="Export" component={Export} options={{ title: 'Export' }} />
      <Stack.Screen name="Profile" component={Profile} options={{ title: 'Profile' }} />
    </Stack.Navigator>
  );
}

export default MainStack;
