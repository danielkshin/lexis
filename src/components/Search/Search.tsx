import './Search.css';

interface SearchProps {
  value: string;
  onChange: (query: string) => void;
  active?: boolean;
  ref?: React.Ref<HTMLInputElement>;
}

const Search = ({ value, onChange, active, ref }: SearchProps) => (
  <input
    ref={ref}
    className={active ? 'search-field active' : 'search-field'}
    aria-label="search"
    placeholder="search"
    value={value}
    onChange={(e) => {
      onChange(e.target.value);
    }}
  />
);

export default Search;
