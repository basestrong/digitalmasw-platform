"use client";

export function FormattedText({ text }: { text: string }) {
  const renderInline = (line: string) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, idx) =>
      part.startsWith("**") && part.endsWith("**") ? (
        <strong key={idx} className="font-bold text-slate-900">
          {part.slice(2, -2)}
        </strong>
      ) : (
        <span key={idx}>{part}</span>
      )
    );
  };

  return (
    <div className="space-y-2 text-sm leading-relaxed text-slate-700">
      {text.split("\n").map((raw, i) => {
        const line = raw.trim();
        if (!line) return <div key={i} className="h-1" />;
        if (/^[-*_]{3,}$/.test(line)) {
          return <hr key={i} className="my-3 border-slate-200" />;
        }
        if (/^#{1,4}\s+/.test(line)) {
          return (
            <h4 key={i} className="pt-2 text-base font-black text-slate-900">
              {line.replace(/^#{1,4}\s+/, "").replace(/\*\*/g, "")}
            </h4>
          );
        }
        if (/^[-*•]\s+/.test(line)) {
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-600" />
              <p className="flex-1">{renderInline(line.replace(/^[-*•]\s+/, ""))}</p>
            </div>
          );
        }
        if (/^\d+\.\s+/.test(line)) {
          const match = line.match(/^(\d+\.)\s+(.*)$/);
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="font-bold text-sky-700 shrink-0">{match?.[1]}</span>
              <p className="flex-1">{renderInline(match?.[2] || line)}</p>
            </div>
          );
        }
        return <p key={i}>{renderInline(line)}</p>;
      })}
    </div>
  );
}
