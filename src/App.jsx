import "./App.css";
import { useEffect, useState } from "react";
import JokeCard from "./JokeCard";

function App() {
  const [jokes, setJokes] = useState([]);
  const [status, setStatus] = useState("loading");
  const [errMsg, setErrMsg] = useState("");

  const fetchJoke = async (url, controller = new AbortController()) => {
    try {
      setStatus("loading");
      const response = await fetch(
        url,
        {
          headers: {
            "X-Api-Key": import.meta.env.VITE_API_NINJAS_KEY,
          },
          signal: controller.signal,
        },
      );

      if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
      }

      const data = await response.json();
      if (controller.signal.aborted) return; // don't touch state if it's a stale run
      if (!Array.isArray(data) || data.length === 0 || typeof data[0]?.joke !== 'string' || data[0].joke.trim() === "") throw new Error("Invalid joke response from API!");
      
      const text = data[0].joke;
      const id = crypto.randomUUID();
      const thisJoke = { id, text };
      setJokes((prevJokes) => [...prevJokes, thisJoke ]);
      setStatus("success");
    } catch (err) {
      if ((err.name === "AbortError" || controller.signal.aborted)) return; // ignore intentional aborts, don't overwrite state from newer requests
      setErrMsg(err.message);
      setStatus("error");
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchJoke("https://api.api-ninjas.com/v1/jokeoftheday", controller);
    // cleanup function 
    return () => {
      controller.abort();
    };
  }, []);

  return (
    <main className='app'>
      <header className='app-header'>
        <p className='eyebrow'>Daily Joke</p>
        <h1>Today's joke</h1>
      </header>

      <JokeCard jokes={jokes} status={status} errMsg={errMsg} />
      <button className='addJoke' disabled={status === 'loading'} onClick={() => fetchJoke("https://api.api-ninjas.com/v1/jokes")}>Fetch another joke!</button>
    </main>
  );
}

export default App;
