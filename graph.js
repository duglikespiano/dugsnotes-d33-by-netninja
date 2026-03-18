import { onSnapshot } from 'https://www.gstatic.com/firebasejs/12.10.0/firebase-firestore.js';
import { PIECHART_VALUE } from './env.js';
import { connectedDb } from './firebase.js';

const dimensions = { height: 300, width: 300, radius: 150 };
const center = { x: dimensions.width / 2 + 5, y: dimensions.height / 2 + 5 };
const svg = d3
	.select('.canvas')
	.append('svg')
	.attr('width', dimensions.width + 150)
	.attr('height', dimensions.height + 150);
const graph = svg.append('g').attr('transform', `translate(${center.x}, ${center.y})`);

const pie = d3
	.pie()
	.sort(null)
	.value((data) => Number(data[PIECHART_VALUE]));

const arcPath = d3
	.arc()
	.outerRadius(dimensions.radius)
	.innerRadius(dimensions.radius / 2);

const color = d3.scaleOrdinal(d3['schemeSet3']);

const legendGroup = svg.append('g').attr('transform', `translate(${dimensions.width + 40}, 10)`);
const legend = d3.legendColor().shape('circle').shapePadding(10).scale(color);

const updateGraph = (data) => {
	// join enhanced data to path elements
	const paths = graph.selectAll('path').data(pie(data));

	// update color scale domain
	color.domain(data.map((d) => d.name));

	// update and call legend
	legendGroup.call(legend);
	legendGroup.selectAll('text').attr('fill', '#fff');

	// handle the exit selection
	paths.exit().transition().duration(750).attrTween('d', arcTweenExit).remove();

	// handle the current DOM path updates
	paths.attr('d', arcPath).transition().duration(750).attrTween('d', arcTweenUpdate);

	// handle the current DOM path updates
	paths
		.enter()
		.append('path')
		.attr('class', 'arc')
		.attr('stroke', '#fff')
		.attr('stroke-width', 3)
		.each(function (d) {
			this._current = d;
		})
		.attr('fill', (d) => color(d.data.name))
		.transition()
		.duration(750)
		.attrTween('d', arcTweenEnter);
};

let graphData = [];
onSnapshot(connectedDb, (snapshot) => {
	snapshot.docChanges().forEach((change) => {
		// if (change.type === 'added') console.log('Added: ', change.doc.data());
		// if (change.type === 'modified') console.log('Modified: ', change.doc.data());
		// if (change.type === 'removed') console.log('Removed: ', change.doc.id, change.doc.data());

		const doc = { ...change.doc.data(), id: change.doc.id };

		switch (change.type) {
			case 'added':
				graphData.push(doc);
				break;
			case 'modified':
				const index = graphData.findIndex((item) => item.id === doc.id);
				graphData[index] = doc;
				break;
			case 'removed':
				graphData = graphData.filter((item) => item.id !== doc.id);
				break;
			default:
				break;
		}
	});
	updateGraph(graphData);
});

function arcTweenEnter(d) {
	const i = d3.interpolate(d.endAngle, d.startAngle);
	return function (t) {
		d.startAngle = i(t);
		return arcPath(d);
	};
}

function arcTweenExit(d) {
	const i = d3.interpolate(d.startAngle, d.endAngle);
	return function (t) {
		d.startAngle = i(t);
		return arcPath(d);
	};
}

function arcTweenUpdate(d) {
	// interpolate between the two objects
	const i = d3.interpolate(this._current, d);

	// update the current prop with new updated data
	this._current = i(1);

	return function (t) {
		return arcPath(i(t));
	};
}
