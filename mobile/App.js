import { StatusBar } from 'expo-status-bar';
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  ScrollView,
} from 'react-native';
import {
  SafeAreaProvider,
  SafeAreaView,
} from 'react-native-safe-area-context';
import * as Crypto from 'expo-crypto';
import { useEffect, useRef, useState } from 'react';

export default function App() {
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
      <SafeAreaView style={styles.safe}>
        <StatusBar style="dark" />
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.eyebrow}>Daily Joke</Text>
            <Text style={styles.title}>Today's jokes</Text>
          </View>

          <ScrollView
            ref={scrollRef}
            style={styles.list}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
          >
            {jokes.map((joke, index) => (
              <View
                key={joke.id}
                style={[
                  styles.jokeRow,
                  index % 2 === 0 ? styles.jokeEven : styles.jokeOdd,
                ]}
              >
                <Text style={styles.jokeText}>{joke.text}</Text>
              </View>
            ))}

            {statusText ? (
              <Text
                style={[
                  styles.status,
                  status === 'error' && styles.statusError,
                ]}
              >
                {statusText}
              </Text>
            ) : null}
          </ScrollView>

          <Pressable
            disabled={status === 'loading'}
            onPress={() =>
              fetchJoke('https://api.api-ninjas.com/v1/jokes')
            }
            style={({ pressed }) => [
              styles.button,
              status === 'loading' && styles.buttonDisabled,
              pressed && status !== 'loading' && styles.buttonPressed,
            ]}
          >
            <Text style={styles.buttonLabel}>
              {status === 'loading' ? 'Fetching…' : 'Fetch another joke'}
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#e8eef5',
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
  },
  header: {
    marginBottom: 20,
  },
  eyebrow: {
    marginBottom: 6,
    fontSize: 13,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: '#5b6b7c',
    fontWeight: '600',
  },
  title: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '700',
    color: '#0f172a',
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
    backgroundColor: '#ffffff',
  },
  jokeOdd: {
    backgroundColor: '#f1f5f9',
  },
  jokeText: {
    fontSize: 17,
    lineHeight: 26,
    color: '#0f172a',
  },
  status: {
    marginTop: 8,
    fontSize: 15,
    color: '#5b6b7c',
  },
  statusError: {
    color: '#b91c1c',
  },
  button: {
    marginTop: 8,
    backgroundColor: '#0f766e',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 18,
    alignItems: 'center',
  },
  buttonPressed: {
    backgroundColor: '#0d9488',
  },
  buttonDisabled: {
    opacity: 0.55,
  },
  buttonLabel: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});
