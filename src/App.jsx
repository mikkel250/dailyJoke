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
      const response = await fetch(url, {
        headers: {
          "X-Api-Key": import.meta.env.VITE_API_NINJAS_KEY,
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
        typeof data[0]?.joke !== "string" ||
        data[0].joke.trim() === ""
      ) {
        throw new Error("Invalid joke response from API!");
      }

      const text = data[0].joke;
      const id = crypto.randomUUID();
      const thisJoke = { id, text };
      setJokes((prevJokes) => [...prevJokes, thisJoke]);
      setStatus("success");
    } catch (err) {
      if (err.name === "AbortError" || controller.signal.aborted) return;
      setErrMsg(err.message);
      setStatus("error");
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchJoke("https://api.api-ninjas.com/v1/jokeoftheday", controller);
    return () => {
      controller.abort();
    };
  }, []);

  return (
    <main className="app">
      <header className="app-header">
        <p className="eyebrow">Daily Joke</p>
        <h1>Today&apos;s jokes</h1>
      </header>

      <JokeCard jokes={jokes} status={status} errMsg={errMsg} />
      <button
        className="add-joke"
        disabled={status === "loading"}
        onClick={() =>
          fetchJoke("https://api.api-ninjas.com/v1/jokes")
        }
      >
        {status === "loading" ? "Fetching…" : "Fetch another joke"}
      </button>
    </main>
  );
}

export default App;
