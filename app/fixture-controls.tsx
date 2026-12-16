'use client';

import { useState, type FormEvent, type ReactNode } from 'react';
import type { LabCase } from './cases';

export type FixtureProps = { scenario: LabCase; pass: () => void };

export function Answer({ scenario, pass }: FixtureProps) {
  return <CheckForm label="核对答案" button="核对" check={data => String(data.get('value')).trim() === scenario.expected} pass={pass}>
    <input name="value" aria-label="核对值" required autoComplete="off" />
  </CheckForm>;
}

export function CheckForm({ label, button = '提交', check, pass, children }: {
  label: string;
  button?: string;
  check: (data: FormData) => boolean;
  pass: () => void;
  children: ReactNode;
}) {
  const [error, setError] = useState(false);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const valid = check(new FormData(event.currentTarget));
    setError(!valid);
    if (valid) pass();
  }
  return <form className="bal-fields" aria-label={label} onSubmit={submit}>
    {children}
    <button type="submit">{button}</button>
    {error && <p role="alert">当前值与任务要求不符，请核对后重试。</p>}
  </form>;
}

export function Choices({ name, options, selected, type = 'radio' }: {
  name: string;
  options: readonly string[];
  selected?: string;
  type?: 'radio' | 'checkbox';
}) {
  return options.map(value => <label key={value} className="bal-choice"><input type={type} name={name} defaultChecked={value === selected} value={value} /> {value}</label>);
}

export function Select({ label, name, options, onChange }: { label: string; name: string; options: readonly string[]; onChange?: (value: string) => void }) {
  return <label>{label}<select name={name} aria-label={label} defaultValue="" required onChange={event => onChange?.(event.currentTarget.value)}>
    <option value="" disabled>请选择</option>{options.map(value => <option key={value}>{value}</option>)}
  </select></label>;
}
