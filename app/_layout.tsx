import React, {useEffect, useState} from 'react';
import {View, Text, Pressable} from 'react-native';
import * as TaskManager from 'expo-task-manager';
import * as Notifications from 'expo-notifications';
import { File, Paths } from 'expo-file-system';

const file = new File(Paths.cache, 'logs.txt');
file.create({overwrite : true});


async function getLogs(): Promise<string> {
  try {
    return file.textSync();
  } catch (e) {
    console.log('Error reading log file', e);
    return 'Error reading log file';
  }
}

async function appendLog(message: string) {
  try {
    const currentLog = file.textSync();
    file.write(currentLog + '\n' + `${new Date().toTimeString()} ` + message + '\n');
  } catch (e) {
    console.log('Error writing log file', e);
  }
}

async function log(message: string) {
  console.log(message);
  await appendLog(message);
}

const BACKGROUND_NOTIFICATION_TASK = 'BACKGROUND-NOTIFICATION-TASK';

TaskManager.defineTask(BACKGROUND_NOTIFICATION_TASK, async () => {
  await log('Running background notification task');
  try {
    const res = await fetch('https://api.restful-api.dev/objects/7');
    const data = await res.json();
    await log('Fetched data from test API: ' + JSON.stringify(data))
  } catch (err) {
    await log('Error fetching data from test API: ' + String(err));
  }
});

Notifications.registerTaskAsync(BACKGROUND_NOTIFICATION_TASK)
  .then(() => log('Registered background notification task'))
    .catch((error) => log('Error registering background notification task' + JSON.stringify(error)));


export default function RootLayout() {
  const [logs, setLogs] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const existing = await Notifications.getPermissionsAsync();
        if (existing.status !== 'granted') {
          const requested = await Notifications.requestPermissionsAsync();
          if (requested.status !== 'granted') {
            await log('Notification permission not granted');
            setLogs(await getLogs());
            return;
          }
        }
        const tokenResp = await Notifications.getDevicePushTokenAsync();
        await log('Push token: ' + tokenResp.data);
      } catch (e) {
        await log('Error getting push token: ' + String(e));
        setLogs(await getLogs());
      }
      setLogs(await getLogs());
    })();
  }, []);


  return (
    <View style={{ flex: 1, padding: 16 , justifyContent: 'space-between', paddingBottom: 64, alignItems: 'center' }}>
      <Text style={{ fontSize: 12, fontFamily: 'Courier' }}>{logs || 'no logs'}</Text>
      <Pressable style={{ backgroundColor:'#d3d3d3', padding: 8}} onPress={() => {
        (async () => {
          setLogs(await getLogs());
        })();
      }}>
        <Text style={{ textDecorationLine: 'underline', fontSize: 16 }}>
          Refresh Logs
        </Text>
      </Pressable>
    </View>
  );
}
