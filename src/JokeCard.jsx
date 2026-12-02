export default function JokeCard({ jokes, status, errMsg }) {
  let content;

  if (status === "loading") {
    content = "...Loading...";
  } else if (status === "error") {
    content = errMsg;
  } else {
    content = "";
  }

  return (
    <div className="jokesContainer">
      <ul className='joke-list'>
        {jokes.map((joke) => (
          <li key={joke.id}>{joke.text}</li>
        ))}
      </ul>
      {content ? <p className='status' aria-live="polite" role="status">{content}</p> : null }
    </div>
  );
}
