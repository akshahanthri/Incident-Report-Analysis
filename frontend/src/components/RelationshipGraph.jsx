import React from 'react';
import { ArrowRight, AlertTriangle, ShieldAlert, CheckCircle, Target } from 'lucide-react';

const RelationshipGraph = ({ analysis }) => {
  if (!analysis) return null;

  // Render a visual flow: Root Causes -> Contributing Factors -> Preventive/Recommendations
  return (
    <div className="flow-graph-container">
      <div className="flow-graph-header">
        <Target size={20} className="text-cyan" />
        <h3>Root Cause Relationship Graph</h3>
      </div>
      
      <div className="flow-graph-body">
        {/* Level 1: Root Causes */}
        <div className="flow-column">
          <div className="column-header red">
            <ShieldAlert size={16} />
            <h4>Root Causes</h4>
          </div>
          <div className="node-list">
            {analysis.root_causes?.slice(0, 3).map((item, idx) => (
              <div key={idx} className="graph-node node-red">
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flow-connector">
          <ArrowRight size={24} className="text-muted" />
        </div>

        {/* Level 2: Contributing Factors */}
        <div className="flow-column">
          <div className="column-header orange">
            <AlertTriangle size={16} />
            <h4>Contributing Factors</h4>
          </div>
          <div className="node-list">
            {analysis.contributing_factors?.slice(0, 3).map((item, idx) => (
              <div key={idx} className="graph-node node-orange">
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="flow-connector">
          <ArrowRight size={24} className="text-muted" />
        </div>

        {/* Level 3: Interventions */}
        <div className="flow-column">
          <div className="column-header green">
            <CheckCircle size={16} />
            <h4>Interventions & Recommendations</h4>
          </div>
          <div className="node-list">
            {analysis.preventive_measures?.slice(0, 2).map((item, idx) => (
              <div key={`pm-${idx}`} className="graph-node node-green">
                <span>{item}</span>
              </div>
            ))}
            {analysis.recommendations?.slice(0, 1).map((item, idx) => (
              <div key={`rec-${idx}`} className="graph-node node-cyan">
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RelationshipGraph;
