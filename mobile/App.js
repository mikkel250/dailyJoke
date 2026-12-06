import { StatusBar } from 'expo-status-bar';
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  ScrollView,
  Appearance,
} from 'react-native';
import {
  SafeAreaProvider,
  SafeAreaView,
} from 'react-native-safe-area-context';
import * as Crypto from 'expo-crypto';
import { useEffect, useRef, useState } from 'react';
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Sun, Moon } from 'lucide-react-native';

const THEME_KEY = "daily-jokes-theme";

const palettes = {
  light: {
    bg: '#e8eef5',
    text: '#0f172a',
    muted: '#5b6b7c',
    cardOdd: '#ffffff',
    cardEven: '#f1f5f9',
    error: '#b91c1c',
    button: '#0f766e',
    buttonPressed: '#115e59',
    buttonLabel: '#ffffff',
  },
  dark: {
    bg: '#0f172a',
    text: '#f1f5f9',
    muted: '#94a3b8',
    cardOdd: '#1e293b',
    cardEven: '#162032',
    error: '#f87171',
    button: '#0f766e',
    buttonPressed: '#115e59',
    buttonLabel: '#ffffff',
  },
};

export default function App() {
  const [theme, setTheme] = useState('light');
  const colors = palettes[theme];
  const styles = createStyles(colors);

  const [jokes, setJokes] = useState([]);
  const [status, setStatus] = useState('loading');
  const [errMsg, setErrMsg] = useState('');
  const scrollRef = useRef(null);

  const fetchJoke = async (url, controller = new AbortController()) => {
    try {
      setStatus('loading');
      const response = await fetch(url, {
        headers: {
          'X-Api-Key': process.env.EXPO_PUBLIC_API_NINJAS_KEY,
        },
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
      }

      const data = await response.json();

      if (controller.signal.aborted) return;

      if (
        !Array.isArray(data) ||
        data.length === 0 ||
        typeof data[0]?.joke !== 'string' ||
        data[0].joke.trim() === ''
      ) {
        throw new Error('Invalid joke response from API!');
      }

      const text = data[0].joke;
      const id = Crypto.randomUUID();
      const thisJoke = { id, text };
      setJokes((prevJokes) => [...prevJokes, thisJoke]);
      setStatus('success');
    } catch (err) {
      if (err.name === 'AbortError' || controller.signal.aborted) return;
      setErrMsg(err.message);
      setStatus('error');
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchJoke('https://api.api-ninjas.com/v1/jokeoftheday', controller);
    return () => {
      controller.abort();
    };
  }, []);

  useEffect(() => {
    (async () => {
      const saved = await AsyncStorage.getItem(THEME_KEY);
      if (saved === "light" || saved === "dark") {
        setTheme(saved);
        return;
      }
      const system = Appearance.getColorScheme() === "dark" ? "dark" : "light";
      setTheme(system);
    })();
  }, [])

  const toggleTheme = () => {
    setTheme((current) => {
      const next = current === "dark" ? "light" : "dark";
      AsyncStorage.setItem(THEME_KEY, next); // fire-and-forget is fine here
      return next;
    });
  };

  const statusText =
    status === 'loading'
      ? 'Loading…'
      : status === 'error'
        ? errMsg
        : null;

  useEffect(() => {
    scrollRef.current?.scrollToEnd({ animated: true });
  }, [jokes.length, statusText]);

  return (
    <SafeAreaProvider>
      <SafeAreaView style={ styles.safe }>
        <StatusBar style={ theme === 'dark' ? 'light' : 'dark' } />
        <View style={ styles.container }>
          <View style={ styles.header }>
            <View style={styles.headerCopy}>
              <Text style={styles.eyebrow}>Daily Joke</Text>
              <Text style={styles.title}>Today's jokes</Text>
            </View>
            <Pressable
              onPress={toggleTheme}
              accessibilityRole="button"
              accessibilityLabel={
                theme === 'dark' ? 'Set Light Theme' : 'Set Dark Theme'
              }
              style={({ pressed }) => [
                styles.themeToggle,
                pressed && styles.themeTogglePressed,
              ]}
            >
              {theme === 'dark' ? (
                <Sun size={20} color={colors.text} />
              ) : (
                <Moon size={20} color={colors.text} />
              )}
            </Pressable>
          </View>

          <ScrollView
            ref={ scrollRef }
            style={ styles.list }
            contentContainerStyle={ styles.listContent }
            showsVerticalScrollIndicator={ false }
          >
            { jokes.map((joke, index) => (
              <View
                key={ joke.id }
                style={ [
                  styles.jokeRow,
                  index % 2 === 0 ? styles.jokeEven : styles.jokeOdd,
                ] }
              >
                <Text style={ styles.jokeText }>{ joke.text }</Text>
              </View>
            )) }

            { statusText ? (
              <Text
                style={ [
                  styles.status,
                  status === 'error' && styles.statusError,
                ] }
              >
                { statusText }
              </Text>
            ) : null }
          </ScrollView>

          <Pressable
            disabled={ status === 'loading' }
            onPress={ () =>
              fetchJoke('https://api.api-ninjas.com/v1/jokes')
            }
            style={ ({ pressed }) => [
              styles.button,
              status === 'loading' && styles.buttonDisabled,
              pressed && status !== 'loading' && styles.buttonPressed,
            ] }
          >
            <Text style={ styles.buttonLabel }>
              { status === 'loading' ? 'Fetching…' : 'Fetch another joke' }
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

function createStyles(colors) {
  return StyleSheet.create({
    safe: {
      flex: 1,
      backgroundColor: colors.bg,
    },
    container: {
      flex: 1,
      paddingHorizontal: 20,
      paddingTop: 12,
      paddingBottom: 16,
    },
    header: {
      marginBottom: 20,
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: 12,
    },
    headerCopy: {
      flex: 1,
    },
    eyebrow: {
      marginBottom: 6,
      fontSize: 13,
      letterSpacing: 1.2,
      textTransform: 'uppercase',
      color: colors.muted,
      fontWeight: '600',
    },
    title: {
      fontSize: 28,
      lineHeight: 34,
      fontWeight: '700',
      color: colors.text,
    },
    themeToggle: {
      width: 40,
      height: 40,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: colors.muted,
      alignItems: 'center',
      justifyContent: 'center',
    },
    themeTogglePressed: {
      backgroundColor: colors.cardEven,
      borderColor: colors.text,
    },
    list: {
      flex: 1,
    },
    listContent: {
      paddingBottom: 16,
      gap: 10,
    },
    jokeRow: {
      borderRadius: 12,
      paddingVertical: 14,
      paddingHorizontal: 16,
    },
    jokeEven: {
      backgroundColor: colors.cardEven,
    },
    jokeOdd: {
      backgroundColor: colors.cardOdd,
    },
    jokeText: {
      fontSize: 17,
      lineHeight: 26,
      color: colors.text,
    },
    status: {
      marginTop: 8,
      fontSize: 15,
      color: colors.muted,
    },
    statusError: {
      color: colors.error,
    },
    button: {
      marginTop: 8,
      backgroundColor: colors.button,
      borderRadius: 12,
      paddingVertical: 14,
      paddingHorizontal: 18,
      alignItems: 'center',
    },
    buttonPressed: {
      backgroundColor: colors.buttonPressed,
    },
    buttonDisabled: {
      opacity: 0.55,
    },
    buttonLabel: {
      color: colors.buttonLabel,
      fontSize: 16,
      fontWeight: '600',
    },
  });
}
