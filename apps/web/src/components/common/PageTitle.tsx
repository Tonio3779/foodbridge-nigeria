
import React from 'react';

type PageTitleProps = {
  eyebrow: string;
  title: string;
  sub: string;
  action?: React.ReactNode;
};

export default function PageTitle({
  eyebrow,
  title,
  sub,
  action,
}: PageTitleProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
      <div>
        <div className="text-xs uppercase tracking-widest font-bold text-leaf">
          {eyebrow}
        </div>
        <h1 className="text-3xl font-bold text-slate-800 mt-2">{title}</h1>
        <p className="text-sm text-slate-500 mt-2">{sub}</p>
      </div>
      {action}
    </div>
  );
}
