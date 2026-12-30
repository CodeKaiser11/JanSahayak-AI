function SearchBar({
  id = "service-search-input",
  name = "search",
  value,
  onChange,
  placeholder,
  label,
  onSubmit,
  buttonText,
}) {
  return (
    <form
      className="search-bar"
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        if (onSubmit) onSubmit(value);
      }}
    >
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <input
        id={id}
        name={name}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
      />
      {buttonText && (
        <button type="submit" className="btn btn-cyan">
          {buttonText}
        </button>
      )}
    </form>
  );
}

export default SearchBar;
