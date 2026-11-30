import "./App.css";
import { useEffect, useState } from "react";
import JokeCard from "./JokeCard";

function App() {
  const [joke, setJoke] = useState("");
  const [status, setStatus] = useState("loading");
  const [errMsg, setErrMsg] = useState("");
  let content;

  if (status === "loading") {
    content = "...Loading...";
  } else if (status === "error") {
    content = errMsg;
  } else {
    content = joke;
  }

  useEffect(() => {
    const fetchJoke = async () => {
      const controller = new AbortController();
      try {
        setStatus("loading");
        const response = await fetch(
          "https://api.api-ninjas.com/v1/jokeoftheday",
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
        const text = data[0].joke;
        setJoke(text);
        setStatus("success");
      } catch (err) {
        if ((err.name = "AbortError" || controller.signal.aborted)) return; // ignore intentional aborts, don't overwrite state from newer requests
        setErrMsg(err.message);
        setStatus("error");
      } finally {
        // only clear loading if this effect run is still active
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };
    fetchJoke();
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

      <JokeCard content={content} />
      <button className='addJoke' onClick={() => fetchNewJoke}></button>
    </main>
  );
}

export default App;
