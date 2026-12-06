import { useEffect, useRef } from "react";

export default function JokeCard({ jokes, status, errMsg }) {
  const listRef = useRef(null);

  let content = null;
  if (status === "loading") {
    content = "Loading…";
  } else if (status === "error") {
    content = errMsg;
  }

  useEffect(() => {
    listRef.current?.scrollTo({
      top: listRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [jokes.length, content]);

  return (
    <div className='jokes-container' ref={listRef}>
      <ul className='joke-list'>
        {jokes.map((joke) => (
          <li key={joke.id} className='joke-row'>
            <p className='joke-text'>{joke.text}</p>
          </li>
        ))}
      </ul>
      {content ? (
        <p
          className={status === "error" ? "status status-error" : "status"}
          aria-live='polite'
          role='status'
        >
          {content}
        </p>
      ) : null}
    </div>
  );
}
