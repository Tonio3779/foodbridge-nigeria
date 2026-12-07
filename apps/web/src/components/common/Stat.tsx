import React from 'react';

type StatProps = {
  label: string;
  value: string | number;
  icon: React.ElementType;
  detail: string;
};

export default function Stat({
  label,
  value,
  icon: Icon,
  detail,
}: StatProps) {
  return (
    <div className="panel p-5">
      <div className="flex justify-between items-start">
        <div className="text-sm text-slate-500">{label}</div>
        <div className="p-2 rounded-xl bg-leaf/10 text-leaf">
          <Icon size={19} />
        </div>
      </div>
      <div className="text-3xl font-bold mt-3">{value}</div>
      <div className="text-xs text-slate-400 mt-2">{detail}</div>
    </div>
  );
}