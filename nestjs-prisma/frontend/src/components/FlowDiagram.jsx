import { DEMO_EVENTS, FLOW_STEPS } from '../constants.js';

export function FlowDiagram({ activeStep }) {
  return (
    <section className="panel">
      <h2>What happens behind the UI</h2>
      <ol className="flow">
        {FLOW_STEPS.map((step) => (
          <li
            key={step.id}
            className={activeStep >= step.id ? 'flow-active' : ''}
          >
            <span>{step.id}</span>
            <div>
              <strong>{step.title}</strong>
              <p>{step.detail}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="demo-types">
        <p className="muted">6 demo events sent on seed:</p>
        <div className="chips">
          {DEMO_EVENTS.map((e) => (
            <span key={e.type} className="chip">
              {e.label}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
