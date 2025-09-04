import React from 'react';

const SummaryOutput = ({ summary }) => {
  return (
    <div className="summary-output">
      <h3>Video Summary</h3>
      <p>{summary}</p>
      <button onClick={() => window.location.reload()}>Process Another</button>
    </div>
  );
};

export default SummaryOutput;