const PlaceholderPage = ({ title, note }) => {
  return (
    <section>
      <h1>{title}</h1>
      <p className="muted">{note}</p>
    </section>
  );
};

export default PlaceholderPage;
