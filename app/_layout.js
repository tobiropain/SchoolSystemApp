  {/* <Stack.Screen name='TeacherResult' options={{headerShown: false}}/> */}
import { View, Text } from 'react-native'
import React from 'react'
import { Stack } from 'expo-router'

export default function RootLayout() {
  return (
    <Stack>
        <Stack.Screen name='index' 
        options={{headerShown: false}}/>
        
        <Stack.Screen name='home' 
        options={{headerShown: false}}/>

        <Stack.Screen name='login'
        options={{headerShown: false}}/>

        <Stack.Screen name='teacher_dashboard'
        options={{headerShown: false}}/>

        <Stack.Screen name='student_dashboard'
        options={{headerShown: false}}/>

        <Stack.Screen name='add_account'
        options={{headerShown: false}}/>

        <Stack.Screen name='student_result'
        options={{headerShown: false}}/>

        <Stack.Screen name='teacher_attendance'
        options={{headerShown: false}}/>

        <Stack.Screen name='teacher_homework'
        options={{headerShown: false}}/>

        <Stack.Screen name='student_homework'
        options={{headerShown: false}}/>

        <Stack.Screen name='school_profile'
        options={{headerShown: false}}/>

        <Stack.Screen name='student_attendance'
        options={{headerShown: false}}/>

        <Stack.Screen name='student_solution'
        options={{headerShown: false}}/>

        <Stack.Screen name='teacher_solution'
        options={{headerShown: false}}/>

    </Stack>
  )
}