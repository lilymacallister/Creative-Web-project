<script>
    import { onMount } from 'svelte';
    import * as d3 from 'd3';

    let { data } = $props();

    let graphData = {
        nodes: data.data.nodes.map((node) => ({ id: node.name, info: node.name })),
        links: data.data.links
    }

    let { nodeBlank, nodeConnected, nodeHovered, connectionBlank, connectionHovered } = { 
        nodeBlank: "#666",
        nodeConnected: "royalblue",
        nodeHovered: "green",
        connectionBlank: "#999",
        connectionHovered: "#68d"
    };

    onMount(() => {
        const width = 1000;
        const height = 750;

        const svg = d3.select("#graph")
            .attr("width", width)
            .attr("height", height);

        // Add a group for zooming
        const zoomGroup = svg.append("g");

        // Add zoom behavior
        const zoom = d3.zoom()
            .scaleExtent([0.25, 5]) // Set zoom scale limits
            .on("zoom", (event) => {
                zoomGroup.attr("transform", event.transform);
            });

        svg.call(zoom);

        const simulation = d3.forceSimulation(graphData.nodes)
            .force("link", d3.forceLink(graphData.links).id(d => d.id).distance(d => 300 / (d.value * d.value)))
            .force("charge", d3.forceManyBody().strength(-500))
            .force("center", d3.forceCenter(width / 2, height / 2));

        // Add links
        const link = zoomGroup.append("g")
            .attr("class", "links")
            .selectAll("line")
            .data(graphData.links)
            .enter()
            .append("line")
            .attr("class", "link")
            .attr("stroke-width", d => d.value)
            .attr("stroke", connectionBlank)
            .attr("stroke-opacity", 0.6);

        // Add nodes
        const node = zoomGroup.append("g")
            .attr("class", "nodes")
            .selectAll("circle")
            .data(graphData.nodes)
            .enter()
            .append("circle")
            .attr("r", 10)
            .attr("fill", nodeBlank)
            .call(d3.drag()
                .on("start", dragStarted)
                .on("drag", dragged)
                .on("end", dragEnded))
            .on("mouseover", handleMouseOver) // Add hover event
            .on("mouseout", handleMouseOut); // Add hover event

        // Add labels
        const label = zoomGroup.append("g")
            .attr("class", "labels")
            .selectAll("text")
            .data(graphData.nodes)
            .enter()
            .append("text")
            .attr("dy", -15)
            .attr("text-anchor", "middle")
            .text(d => d.id);

        // Tooltip for hover
        const tooltip = d3.select("body")
            .append("div")
            .style("position", "absolute")
            .style("background", "#fff")
            .style("border", "1px solid #ccc")
            .style("padding", "5px")
            .style("border-radius", "4px")
            .style("box-shadow", "0px 2px 10px rgba(0, 0, 0, 0.2)")
            .style("visibility", "hidden");

        // Update positions on each tick
        simulation.on("tick", () => {
            link
                .attr("x1", d => d.source.x)
                .attr("y1", d => d.source.y)
                .attr("x2", d => d.target.x)
                .attr("y2", d => d.target.y);

            node
                .attr("cx", d => d.x)
                .attr("cy", d => d.y);

            label
                .attr("x", d => d.x)
                .attr("y", d => d.y);
        });

        // Drag event handlers
        function dragStarted(event, d) {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            d.fx = d.x;
            d.fy = d.y;
        }

        function dragged(event, d) {
            d.fx = event.x;
            d.fy = event.y;
        }

        function dragEnded(event, d) {
            if (!event.active) simulation.alphaTarget(0);
            d.fx = null;
            d.fy = null;
        }

        // Hover event handlers
        function handleMouseOver(event, d) {
            link
                .attr("stroke", linkData => 
                    linkData.source.id === d.id || linkData.target.id === d.id ? connectionHovered : connectionBlank
                )
                .attr("stroke-opacity", linkData => 
                    linkData.source.id === d.id || linkData.target.id === d.id ? 1 : 0.6
                );

            node
                .attr("fill", nodeData => 
                    graphData.links.some(linkData => 
                        (linkData.source.id === d.id && linkData.target.id === nodeData.id) ||
                        (linkData.target.id === d.id && linkData.source.id === nodeData.id)
                    ) ? nodeConnected : nodeBlank
                );

            d3.select(event.target).attr("fill", nodeHovered);

            tooltip
                .style("visibility", "visible")
                .text(d.info)
                .style("top", `${event.pageY + 10}px`)
                .style("left", `${event.pageX + 10}px`);
        }

        function handleMouseOut() {
            link
                .attr("stroke", connectionBlank)
                .attr("stroke-opacity", 0.6);

            node
                .attr("fill", nodeBlank);

            tooltip.style("visibility", "hidden");
        }
    });
</script>

<main>
    <h1>Force-Directed Graph</h1>
    <p><a href="/">← Back to Home</a></p>
    <svg id="graph"></svg>
</main>

<style>
    main {
        max-width: 64rem;
        margin: 2rem auto;
        padding: 0 1.5rem;
        font-family: system-ui, sans-serif;
    }
    #graph {
        border: 1px solid #999;
        border-radius: 10px;
        background-color: #f9f9f9;
    }
    .links line {
        stroke: #999;
        stroke-opacity: 0.6;
    }
    .nodes circle {
        stroke: #fff;
        stroke-width: 1.5px;
    }
    .labels text {
        font-size: 12px;
        pointer-events: none;
    }
    .tooltip {
        font-size: 12px;
        color: #333;
    }
</style>