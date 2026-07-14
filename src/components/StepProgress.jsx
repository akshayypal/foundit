export default function StepProgress({ currentStep, totalSteps, labels }) {
  return (
    <div className="step-progress">
      {Array.from({ length: totalSteps }, (_, i) => {
        const stepNum = i + 1;
        const isDone = stepNum < currentStep;
        const isActive = stepNum === currentStep;
        return (
          <div key={stepNum} className="step-progress-item">
            {/* Connector line (not for first item) */}
            {i > 0 && (
              <div
                className={`step-progress-line ${isDone ? 'filled' : ''}`}
                style={{ right: '50%', left: '-50%' }}
              />
            )}
            <div className={`step-progress-circle ${
              isDone ? 'done' : isActive ? 'active' : 'pending'
            }`}>
              {isDone
                ? <span className="material-symbols-rounded" style={{ fontSize: 16 }}>check</span>
                : stepNum
              }
            </div>
            {labels?.[i] && (
              <span className={`step-progress-label ${isActive ? 'active-label' : ''}`}>
                {labels[i]}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
