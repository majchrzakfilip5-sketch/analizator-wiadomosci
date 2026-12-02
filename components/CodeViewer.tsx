"use client";

import { useState } from "react";
import { GITHUB_URL } from "@/lib/site";

export interface CodeFile {
  path: string;
  label: string;
  note: string;
  code: string;
  lines: number;
}

export function CodeViewer({ files }: { files: CodeFile[] }) {
  const [activePath, setActivePath] = useState(files[0]?.path ?? "");
  const active = files.find((file) => file.path === activePath) ?? files[0];

  if (!active) return null;

  return (
    <div className="code">
      <div className="code__tabs" role="tablist" aria-label="Pliki źródłowe">
        {files.map((file) => (
          <button
            key={file.path}
            type="button"
            role="tab"
            aria-selected={file.path === active.path}
            className={`code__tab${file.path === active.path ? " code__tab--active" : ""}`}
            onClick={() => setActivePath(file.path)}
          >
            {file.label}
          </button>
        ))}
      </div>

      <div className="code__head">
        <span className="code__path">{active.path}</span>
        <span className="code__head-side">
          <span className="code__meta num">{active.lines} linii</span>
          <a
            className="code__link"
            href={`${GITHUB_URL}/blob/main/${active.path}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Otwórz plik na GitHubie
          </a>
        </span>
      </div>

      <p className="code__note">{active.note}</p>

      <pre className="code__body">
        <code>{active.code}</code>
      </pre>
    </div>
  );
}
