import assert from 'node:assert/strict';
import test from 'node:test';

import { CannyAlgorithm } from '../src/algorithms/CannyAlgorithm.js';

// Node has no ImageData; the algorithm only needs its shape.
globalThis.ImageData ??= class {
    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.data = new Uint8ClampedArray(width * height * 4);
    }
};

// A flat grey square with one bright vertical stripe: a single clear edge.
function stripeImage(width = 24, height = 16) {
    const data = new Uint8ClampedArray(width * height * 4);
    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const value = x >= 10 && x < 14 ? 230 : 60;
            const i = (y * width + x) * 4;
            data[i] = data[i + 1] = data[i + 2] = value;
            data[i + 3] = 255;
        }
    }
    return { width, height, data };
}

function blackShare(imageData) {
    const red = imageData.data.filter((_, i) => i % 4 === 0);
    return red.filter((value) => value === 0).length / red.length;
}

test('pixels with no gradient stay white at every threshold', () => {
    const edges = new CannyAlgorithm().doubleThreshold(new Float32Array([0, 0, 5, 200]), 0, 0);
    assert.deepEqual([...edges], [255, 255, 0, 0]);
});

for (const [low, high] of [[50, 150], [0, 150], [50, 0], [0, 0]]) {
    test(`Canny with low=${low} high=${high} still leaves most of the page white`, () => {
        const algorithm = new CannyAlgorithm();
        const edges = algorithm.process(stripeImage(), {
            ...algorithm.defaultSettings,
            cannyLow: low,
            cannyHigh: high,
            morphOpen: 0,
            morphClose: 0,
            lineThickness: 1
        });
        assert.ok(blackShare(edges) < 0.5, `only edges should be black, got ${blackShare(edges)}`);
        assert.ok(blackShare(edges) > 0, 'the stripe should still produce an edge');
    });
}
