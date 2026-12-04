import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import { useEffect, useState } from 'react';

export default function App() {
  const [jokes, setJokes] = useState([]);
  const [status, setStatus] = useState("loading");
  const [errMsg, setErrMsg] = useState("");

  const fetchJoke = async (url, controller = new AbortController()) => {
    try {
      setStatus("loading");
      const response = await fetch(url, {
        headers: {
          "X-Api-key": process.env.EXPO_PUBLIC_API_NINJAS_KEY,
        },
        signal: controller.signal,
      }
      );

      if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
      }

      const data = await response.json();

      if (controller.signal.aborted) return; // don't update state on stale runs, exit early

      if (!Array.isArray(data) || data.length === 0 || typeof data[0]?.joke !== 'string' || data[0].joke.trim() === '') throw new Error("Invalid joke response from API!");

      const text = data[0].joke;
      const id = crypto.randomUUID();
      const thisJoke = { id, text };
      setJokes(prevJokes => [...prevJokes, thisJoke]);
      setStatus('success');
    } catch (err) {
      if (err.name === "AbortError" || controller.signal.aborted) return; // ignore intentional aborts
      setErrMsg(err.message);
      setStatus("error");
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    fetchJoke("https://api.api-ninjas.com/v1/jokeoftheday", controller);
    return () => {
      controller.abort();
    }
  }, []);

  return (
    <View style={ styles.container }>
      { jokes.map((joke, index) => <Text key={ joke.id } style={ index % 2 === 0 ? styles.even : styles.odd }>{ joke.text }</Text>) }
      <Pressable
        disabled={ status === 'loading' }
        onPress={ () => fetchJoke('https://api.api-ninjas.com/v1/jokes') }>
        <Text>Fetch another joke</Text>
      </Pressable>
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  even: { backgroundColor: '#f3f4f6' },
  odd: { backgroundColor: '#ffffff' },
});
