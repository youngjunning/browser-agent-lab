'use client';

import { useState } from 'react';
import { type LabCase } from './cases';
import { Files, Navigation, Presentation, storageKeyFor } from './browser-fixtures';
import { Data, Dynamic } from './data-fixtures';
import { Forms, Keyboard, Locators, Overlays } from './interaction-fixtures';
import Workflows from './workflow-fixtures';

const players = {
  locators: Locators,
  forms: Forms,
  keyboard: Keyboard,
  overlays: Overlays,
  dynamic: Dynamic,
  data: Data,
  navigation: Navigation,
  'files-state': Files,
  presentation: Presentation,
  workflows: Workflows,
};

export default function CasePlayer({ scenario, receipt = false }: { scenario: LabCase; receipt?: boolean }) {
  const [passed, setPassed] = useState(false);
  const Fixture = players[scenario.group];
  function reset() {
    if (scenario.id === 'local-storage') localStorage.removeItem(storageKeyFor(scenario.id));
    if (scenario.id === 'session-storage') sessionStorage.removeItem(storageKeyFor(scenario.id));
    location.replace(scenario.path);
  }
  return <>
    <section className="bal-workbench" aria-labelledby="fixture-heading">
      <div className="bal-panel-heading"><h2 id="fixture-heading">操作页面</h2><button className="bal-reset" onClick={reset}>重置用例</button></div>
      <div className="bal-fixture" data-case-id={scenario.id}><Fixture scenario={scenario} receipt={receipt} pass={() => setPassed(true)} /></div>
    </section>
    <section className="bal-result" aria-labelledby="result-heading">
      <h2 id="result-heading">验收结果</h2>
      <p role="status" data-case-result={passed ? 'passed' : 'pending'} data-case-id={scenario.id}>{passed ? scenario.expected : '等待完成任务'}</p>
    </section>
  </>;
}
