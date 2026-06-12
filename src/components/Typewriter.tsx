'use client';

import React, { useState, useEffect } from 'react';

// Static session-level cache of already typed-out strings
const animatedTexts = new Set<string>();

interface TypewriterProps {
  text: string;
  speed?: number;
  className?: string;
}

export default function Typewriter({ text, speed = 12, className = '' }: TypewriterProps) {
  const [displayedText, setDisplayedText] = useState(() => {
    // If text has already been animated in this session, return it immediately
    if (animatedTexts.has(text)) {
      return text;
    }
    return '';
  });

  const [isDone, setIsDone] = useState(() => animatedTexts.has(text));

  useEffect(() => {
    if (animatedTexts.has(text)) {
      setDisplayedText(text);
      setIsDone(true);
      return;
    }

    setDisplayedText('');
    setIsDone(false);
    
    let currentIndex = 0;
    const intervalId = setInterval(() => {
      setDisplayedText((prev) => prev + text.charAt(currentIndex));
      currentIndex++;
      
      if (currentIndex >= text.length) {
        clearInterval(intervalId);
        animatedTexts.add(text);
        setIsDone(true);
      }
    }, speed);

    return () => clearInterval(intervalId);
  }, [text, speed]);

  return (
    <span className={className}>
      {displayedText}
      {!isDone && (
        <span className="inline-block w-1.5 h-4 ml-0.5 bg-indigo-400 animate-pulse animate-duration-1000 align-middle"></span>
      )}
    </span>
  );
}
