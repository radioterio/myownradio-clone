"use client";

// Port of the legacy <hashtags> directive: a contenteditable tag input. Enter or
// comma pushes a tag (stripping a leading #), Backspace on empty pops the last,
// blur pushes, clicking a tag removes it. Model value = tags.join(",").
// Rendered as a .hashtags element so the vendored CSS applies.

import { useEffect, useRef, useState } from "react";

export function HashtagInput({
  value,
  onChange,
  placeholder = "Type new hashtag here",
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  const [tags, setTags] = useState<string[]>([]);
  const editableRef = useRef<HTMLSpanElement | null>(null);

  // Seed tags from the model value.
  useEffect(() => {
    setTags(value.length ? value.split(",").map((t) => t.trim()) : []);
  }, [value]);

  const commit = (next: string[]) => {
    setTags(next);
    onChange(next.join(","));
  };

  const push = () => {
    const el = editableRef.current;
    if (!el) return;
    const text = el.innerHTML;
    if (text.length) {
      const tag = text.startsWith("#") ? text.slice(1) : text;
      commit([...tags, tag]);
      el.innerHTML = "";
    }
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLSpanElement>) => {
    const el = event.currentTarget;
    if (event.key === "Backspace" && el.innerHTML.length === 0) {
      commit(tags.slice(0, -1));
      event.preventDefault();
    } else if (event.key === "Enter" || event.key === ",") {
      push();
      event.preventDefault();
    }
  };

  return (
    <div className="hashtags" onClick={() => editableRef.current?.focus()}>
      <span className="tags">
        {tags.map((tag, i) => (
          <span
            key={`${tag}-${i}`}
            className="tag"
            onClick={() => commit(tags.filter((_, index) => index !== i))}
          >
            {tag}
          </span>
        ))}
      </span>
      <span
        ref={editableRef}
        className="current-tag"
        contentEditable
        suppressContentEditableWarning
        onKeyDown={onKeyDown}
        onBlur={push}
        // CSS reads attr(placeholder) via :empty:before.
        {...{ placeholder }}
      />
    </div>
  );
}
