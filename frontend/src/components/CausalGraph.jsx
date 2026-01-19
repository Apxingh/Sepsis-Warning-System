import React, { useEffect, useRef, useState } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import { useResizeDetector } from 'react-resize-detector';

const CausalGraph = ({ data, patientId, riskScore = 0.5, width, height }) => {
    const graphRef = useRef();
    const { width: containerWidth, height: containerHeight, ref: containerRef } = useResizeDetector();

    // Pseudo-random generator from PatientDetail
    const seededRandom = (seed) => {
        let x = Math.sin(seed++) * 10000;
        return x - Math.floor(x);
    };

    const generateGraph = (pid) => {
        const seed = parseInt(pid || '12345', 10);
        // Intensity scales based on risk
        const intensity = riskScore > 0.6 ? 1.5 : riskScore < 0.3 ? 0.3 : 0.8;

        // Dynamic Nodes
        const nodes = [
            { id: 'Infection', group: 1, val: 20 },
            { id: 'Inflammation', group: 1, val: 15 + seededRandom(seed) * 10 },
            { id: 'Coagulation', group: 2, val: 10 + seededRandom(seed + 1) * 5 },
            { id: 'Hypotension', group: 2, val: 15 + seededRandom(seed + 2) * 10 },
            { id: 'Sepsis', group: 3, val: 30 * intensity },
            { id: 'Lactate', group: 2, val: 8 + seededRandom(seed + 3) * 8 },
            { id: 'Creatinine', group: 2, val: 12 + seededRandom(seed + 4) * 5 },
            { id: 'OrganFailure', group: 3, val: 25 * intensity }
        ];

        // Dynamic Links scaled by intensity
        const links = [
            { source: 'Infection', target: 'Inflammation', value: 5 * intensity },
            { source: 'Inflammation', target: 'Coagulation', value: 3 * intensity },
            { source: 'Inflammation', target: 'Hypotension', value: (4 + seededRandom(seed) * 5) * intensity },
            { source: 'Hypotension', target: 'Lactate', value: (3 + seededRandom(seed + 1) * 4) * intensity },
            { source: 'Hypotension', target: 'Sepsis', value: 8 * intensity },
            { source: 'Coagulation', target: 'OrganFailure', value: 5 * intensity },
            { source: 'Sepsis', target: 'OrganFailure', value: 10 * intensity },
            // Random extra edges
            ...(seededRandom(seed + 5) > 0.5 ? [{ source: 'Lactate', target: 'Sepsis', value: 6 * intensity }] : []),
            ...(seededRandom(seed + 6) > 0.5 ? [{ source: 'Creatinine', target: 'OrganFailure', value: 7 * intensity }] : [])
        ];

        return { nodes, links };
    };

    // Use passed data OR generate based on ID OR default static
    const getNormalizedData = () => {
        if (!data) return patientId ? generateGraph(patientId) : generateGraph('12345');

        const intensity = riskScore > 0.6 ? 1.2 : 0.7;

        // Check if data is already in nodes/links format or backend nodes/edges format
        if (data.nodes && Array.isArray(data.nodes) && typeof data.nodes[0] === 'string') {
            return {
                nodes: data.nodes.map(name => ({
                    id: name,
                    group: name === 'Sepsis' || name === 'OrganFailure' ? 3 : (['HR', 'MAP', 'Lactate', 'Hypotension'].includes(name) ? 2 : 1),
                    val: (name === 'Sepsis' ? 25 : 15) * intensity
                })),
                links: data.edges.map(edge => ({
                    source: edge.source,
                    target: edge.target,
                    value: (Math.abs(edge.weight) * 10 || 5) * intensity
                }))
            };
        }

        return data;
    };

    const graphData = getNormalizedData();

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
                nodeCanvasObject={(node, ctx, globalScale) => {
                    if (!isFinite(node.x) || !isFinite(node.y)) return;

                    const label = node.id;
                    const fontSize = 13 / globalScale;
                    ctx.font = `${fontSize}px 'Outfit', sans-serif`;
                    const textWidth = ctx.measureText(label).width;

                    // Base Colors
                    const isDangerNode = node.group === 3;
                    const baseColor = node.group === 1 ? '#06b6d4' : node.group === 2 ? '#8b5cf6' : '#f43f5e';

                    // Dim danger nodes if risk is low
                    let color = baseColor;
                    if (isDangerNode && riskScore < 0.3) color = '#4b5563'; // Grayish
                    else if (isDangerNode && riskScore < 0.6) color = '#fca5a5'; // Light red

                    // Draw Glow (Intensity based on risk for danger nodes)
                    const glowScale = isDangerNode ? Math.max(0.5, riskScore * 2) : 1;
                    const gradient = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, 12 * glowScale);
                    gradient.addColorStop(0, color + '99');
                    gradient.addColorStop(1, 'transparent');
                    ctx.fillStyle = gradient;
                    ctx.beginPath();
                    ctx.arc(node.x, node.y, 12 * glowScale, 0, 2 * Math.PI);
                    ctx.fill();

                    // Label Background
                    ctx.fillStyle = 'rgba(2, 6, 23, 0.9)';
                    const padding = 4 / globalScale;
                    ctx.fillRect(
                        node.x - textWidth / 2 - padding,
                        node.y - fontSize - 14,
                        textWidth + padding * 2,
                        fontSize + padding
                    );

                    // Label Text
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillStyle = isDangerNode && riskScore < 0.3 ? '#9ca3af' : '#ffffff';
                    ctx.fillText(label, node.x, node.y - fontSize - 12 + padding / 2);

                    // Central Node
                    ctx.fillStyle = color;
                    ctx.beginPath();
                    ctx.arc(node.x, node.y, 4, 0, 2 * Math.PI);
                    ctx.fill();
                    ctx.strokeStyle = '#fff';
                    ctx.lineWidth = 1 / globalScale;
                    ctx.stroke();
                }}
                linkColor={() => 'rgba(255,255,255,0.08)'}
                linkDirectionalParticles={riskScore > 0.6 ? 6 : riskScore < 0.3 ? 1 : 3}
                linkDirectionalParticleWidth={1.5}
                linkDirectionalParticleSpeed={d => (d.value || 5) * 0.002 * (riskScore + 0.5)}
                backgroundColor="rgba(0,0,0,0)"
                cooldownTicks={150}
                onEngineStop={() => graphRef.current.zoomToFit(400)}
            />
        </div>
    );
};

export default CausalGraph;
