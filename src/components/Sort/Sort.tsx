import './Sort.css';

interface SortProps {
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}

const Sort = ({ value, options, onChange }: SortProps) => (
  <span className="sort definition">
    <select
      aria-label="sort by"
      value={value}
      onChange={(e) => {
        onChange(e.target.value);
        const select = e.target;
        window.setTimeout(() => {
          select.blur();
        });
      }}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  </span>
);

export default Sort;
