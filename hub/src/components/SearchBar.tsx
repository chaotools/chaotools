import { memo, useEffect, useRef } from 'react';
import { HubIcon } from './HubIcon';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  onSubmit?: () => void;
}

export const SearchBar = memo<SearchBarProps>(function SearchBar({
  value, onChange, placeholder = '搜索工具...', autoFocus = false, onSubmit,
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => { if (autoFocus) inputRef.current?.focus(); }, [autoFocus]);
  const clear = () => { onChange(''); inputRef.current?.focus(); };
  return (
    <form className={`search-bar ${onSubmit ? 'search-bar--submit' : ''}`} role="search"
      onSubmit={(event) => { event.preventDefault(); onSubmit?.(); }}>
      <span className="search-bar__icon"><HubIcon name="search" width={21} height={21} /></span>
      <input
        ref={inputRef} type="search" className="search-bar__input"
        placeholder={placeholder} value={value} onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => { if (event.key === 'Escape') { event.preventDefault(); clear(); } }}
        aria-label="搜索工具" autoComplete="off"
      />
      {value && <button type="button" className="search-bar__clear" onClick={clear} aria-label="清除搜索" title="清除">×</button>}
      {onSubmit && <button type="submit" className="search-bar__submit">搜索 <HubIcon name="arrow" width={17} height={17} /></button>}
    </form>
  );
});
