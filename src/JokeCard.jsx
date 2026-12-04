import { useEffect, useRef } from "react";

export default function JokeCard({ jokes, status, errMsg }) {
  const endRef = useRef(null);

  let content = null;
  if (status === "loading") {
    content = "Loading…";
  } else if (status === "error") {
    content = errMsg;
  }

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [jokes.length, content]);

  return (
    <div className="jokes-container">
      <ul className="joke-list">
        {jokes.map((joke) => (
          <li key={joke.id} className="joke-row">
            <p className="joke-text">{joke.text}</p>
          </li>
        ))}
      </ul>
      {content ? (
        <p
          className={
            status === "error" ? "status status-error" : "status"
          }
          aria-live="polite"
          role="status"
        >
          {content}
        </p>
      ) : null}
      <div ref={endRef} />
    </div>
  );
}
