import React, { useEffect, useRef, useState } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import { useResizeDetector } from 'react-resize-detector';

const CausalGraph = ({ data, patientId, width, height }) => {
    const graphRef = useRef();
    const { width: containerWidth, height: containerHeight, ref: containerRef } = useResizeDetector();

    // Pseudo-random generator from PatientDetail (duplicated for standalone component independence)
    const seededRandom = (seed) => {
        let x = Math.sin(seed++) * 10000;
        return x - Math.floor(x);
    };

    const generateGraph = (pid) => {
        const seed = parseInt(pid || '12345', 10);

        // Dynamic Nodes
        const nodes = [
            { id: 'Infection', group: 1, val: 20 },
            { id: 'Inflammation', group: 1, val: 15 + seededRandom(seed) * 10 },
            { id: 'Coagulation', group: 2, val: 10 + seededRandom(seed + 1) * 5 },
            { id: 'Hypotension', group: 2, val: 15 + seededRandom(seed + 2) * 10 },
            { id: 'Sepsis', group: 3, val: 30 },
            { id: 'Lactate', group: 2, val: 8 + seededRandom(seed + 3) * 8 },
            { id: 'Creatinine', group: 2, val: 12 + seededRandom(seed + 4) * 5 },
            { id: 'OrganFailure', group: 3, val: 25 }
        ];

        // Dynamic Links based on 'severity' (seed)
        const links = [
            { source: 'Infection', target: 'Inflammation', value: 5 },
            { source: 'Inflammation', target: 'Coagulation', value: 3 },
            { source: 'Inflammation', target: 'Hypotension', value: 4 + seededRandom(seed) * 5 },
            { source: 'Hypotension', target: 'Lactate', value: 3 + seededRandom(seed + 1) * 4 },
            { source: 'Hypotension', target: 'Sepsis', value: 8 },
            { source: 'Coagulation', target: 'OrganFailure', value: 5 },
            { source: 'Sepsis', target: 'OrganFailure', value: 10 },
            // Random extra edges
            ...(seededRandom(seed + 5) > 0.5 ? [{ source: 'Lactate', target: 'Sepsis', value: 6 }] : []),
            ...(seededRandom(seed + 6) > 0.5 ? [{ source: 'Creatinine', target: 'OrganFailure', value: 7 }] : [])
        ];

        return { nodes, links };
    };

    // Use passed data OR generate based on ID OR default static
    const graphData = data || (patientId ? generateGraph(patientId) : generateGraph('12345'));

    return (
        <div ref={containerRef} style={{ width: '100%', height: '100%', minHeight: '400px' }}>
            <ForceGraph2D
                ref={graphRef}
                width={containerWidth || 600}
                height={containerHeight || 400}
                graphData={graphData}
                nodeLabel="id"
                nodeColor={node => {
                    if (node.group === 1) return '#06b6d4'; // Cyan
                    if (node.group === 2) return '#8b5cf6'; // Purple
                    if (node.group === 3) return '#f43f5e'; // Rose
                    return '#9ca3af';
                }}
                nodeRelSize={6}
                linkColor={() => 'rgba(255,255,255,0.2)'}
                linkDirectionalParticles={2}
                linkDirectionalParticleSpeed={d => d.value * 0.001}
                backgroundColor="rgba(0,0,0,0)" // Transparent for glassmorphism
                cooldownTicks={100}
                onEngineStop={() => graphRef.current.zoomToFit(400)}
            />
        </div>
    );
};

export default CausalGraph;
