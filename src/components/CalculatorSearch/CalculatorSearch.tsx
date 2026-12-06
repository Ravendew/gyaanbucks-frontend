'use client';

import CategoryIcon from '@/components/CategoryIcon/CategoryIcon';
import Link from 'next/link';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { searchCalculatorDirectory } from '@/data/calculatorRegistry';
import styles from './CalculatorSearch.module.css';

type CalculatorSearchProps = {
  compact?: boolean;
  autoFocus?: boolean;
  inputId?: string;
  onNavigate?: () => void;
};

export default function CalculatorSearch({
  compact = false,
  autoFocus = false,
  inputId,
  onNavigate,
}: CalculatorSearchProps) {
  const [query, setQuery] = useState('');
  const [blogSearch, setBlogSearch] = useState<{query:string;results:{id:string;title:string;excerpt:string;route:string}[]}>({query:'',results:[]});
  const [activeIndex, setActiveIndex] = useState(-1);
  const generatedId = useId();
  const searchInputId = inputId ?? `calculator-search-${generatedId}`;
  const resultsId = `${searchInputId}-results`;
  const inputRef = useRef<HTMLInputElement>(null);
  const results = useMemo(() => searchCalculatorDirectory(query), [query]);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  useEffect(() => {
    const normalized=query.trim();
    if(normalized.length<2)return;
    const controller=new AbortController();
    const timer=window.setTimeout(async()=>{try{const response=await fetch(`/api/search/blogs?q=${encodeURIComponent(normalized)}`,{signal:controller.signal});if(response.ok){const body=await response.json() as {results:{id:string;title:string;excerpt:string;route:string}[]};setBlogSearch({query:normalized,results:body.results});}}catch(error){if((error as Error).name!=='AbortError')setBlogSearch({query:normalized,results:[]});}},180);
    return()=>{window.clearTimeout(timer);controller.abort();};
  },[query]);

  const blogResults=query.trim().length>=2&&blogSearch.query===query.trim()?blogSearch.results:[];
  const totalResults=results.length+blogResults.length;
  const moveSelection=(event:React.KeyboardEvent<HTMLInputElement>)=>{
    if(!['ArrowDown','ArrowUp','Enter','Escape'].includes(event.key))return;
    if(event.key==='Escape'){setQuery('');setActiveIndex(-1);return;}
    if(event.key==='Enter'&&activeIndex>=0){event.preventDefault();document.querySelector<HTMLAnchorElement>(`#${CSS.escape(resultsId)} a[data-index="${activeIndex}"]`)?.click();return;}
    if(event.key==='ArrowDown'||event.key==='ArrowUp'){event.preventDefault();setActiveIndex(current=>event.key==='ArrowDown'?(current+1)%Math.max(totalResults,1):(current<=0?totalResults-1:current-1));}
  };

  const highlighted=(text:string)=>{const needle=query.trim();if(!needle)return text;const index=text.toLowerCase().indexOf(needle.toLowerCase());if(index<0)return text;return <>{text.slice(0,index)}<mark>{text.slice(index,index+needle.length)}</mark>{text.slice(index+needle.length)}</>;};

  return (
    <section
      className={`${styles.search} ${compact ? styles.compact : ''}`}
      aria-label="Calculator search"
    >
      <label htmlFor={searchInputId}>Search calculators</label>
      <div className={styles.inputRow}>
        <input
          ref={inputRef}
          id={searchInputId}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search calculators or categories"
          autoComplete="off"
          role="combobox"
          aria-expanded={Boolean(query.trim())}
          aria-controls={resultsId}
          aria-activedescendant={activeIndex>=0?`${resultsId}-${activeIndex}`:undefined}
          onKeyDown={moveSelection}
        />
        {query && (
          <button
            type="button"
            className={styles.clearButton}
            aria-label="Clear calculator search"
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
          >
            ×
          </button>
        )}
      </div>
      {query.trim() && (
        <div id={resultsId} className={styles.results} aria-live="polite">
          {totalResults > 0 ? (
            <>{results.map((result,index) => (
              <Link
                key={`${result.kind}-${result.id}`}
                href={result.route}
                onClick={onNavigate}
                id={`${resultsId}-${index}`}
                data-index={index}
                aria-selected={activeIndex===index}
              >
                <span className={styles.resultIcon} aria-hidden="true">
                  <CategoryIcon id={result.kind === "category" ? result.id : undefined}/>
                </span>
                <span className={styles.resultText}>
                  <strong>{highlighted(result.title)}</strong>
                  <span>{result.shortDescription}</span>
                  <small>
                    {result.kind === 'category' ? 'Calculator category' : 'Calculator'}
                  </small>
                </span>
              </Link>
            ))}{blogResults.map((result,offset)=>{const index=results.length+offset;return <Link key={`blog-${result.id}`} href={result.route} onClick={onNavigate} id={`${resultsId}-${index}`} data-index={index} aria-selected={activeIndex===index}><span className={styles.resultIcon} aria-hidden="true">✎</span><span className={styles.resultText}><strong>{highlighted(result.title)}</strong><span>{result.excerpt}</span><small>Published guide</small></span></Link>})}</>
          ) : (
            <p>No published calculator or category matches that search.</p>
          )}
        </div>
      )}
    </section>
  );
}
