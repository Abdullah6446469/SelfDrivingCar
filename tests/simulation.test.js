const test = require("node:test");
const assert = require("node:assert/strict");

const { lerp, getIntersection, polysIntersect } = require("../utils");
const { NeuralNetwork } = require("../network");

test("lerp interpolates linear endpoints and midpoint", () => {
    assert.equal(lerp(0, 10, 0), 0);
    assert.equal(lerp(0, 10, 1), 10);
    assert.equal(lerp(-4, 6, 0.5), 1);
});

test("getIntersection detects crossing segments and ignores parallel lines", () => {
    const hit = getIntersection(
        { x: 0, y: 0 },
        { x: 10, y: 10 },
        { x: 0, y: 10 },
        { x: 10, y: 0 }
    );
    assert.ok(hit !== null);
    assert.equal(hit.x, 5);
    assert.equal(hit.y, 5);
    assert.equal(hit.offset, 0.5);

    const parallel = getIntersection(
        { x: 0, y: 0 },
        { x: 10, y: 0 },
        { x: 0, y: 5 },
        { x: 10, y: 5 }
    );
    assert.equal(parallel, null);
});

test("polysIntersect distinguishes overlapping and separated polygons", () => {
    const squareA = [
        { x: 0, y: 0 },
        { x: 10, y: 0 },
        { x: 10, y: 10 },
        { x: 0, y: 10 },
    ];
    const squareB = [
        { x: 5, y: 5 },
        { x: 15, y: 5 },
        { x: 15, y: 15 },
        { x: 5, y: 15 },
    ];
    const squareFar = [
        { x: 20, y: 20 },
        { x: 30, y: 20 },
        { x: 30, y: 30 },
        { x: 20, y: 30 },
    ];

    assert.equal(polysIntersect(squareA, squareB), true);
    assert.equal(polysIntersect(squareA, squareFar), false);
});

test("NeuralNetwork produces binary outputs and respects mutation amount", () => {
    const net = new NeuralNetwork([5, 6, 4]);
    assert.equal(net.levels.length, 2);

    const outputs = NeuralNetwork.feedForward([0.2, 0.8, 0.0, 0.5, 1.0], net);
    assert.equal(outputs.length, 4);
    for (const val of outputs) {
        assert.ok(val === 0 || val === 1);
    }

    const before = JSON.stringify(net);
    NeuralNetwork.mutate(net, 0);
    assert.equal(JSON.stringify(net), before);

    NeuralNetwork.mutate(net, 1);
    for (const level of net.levels) {
        for (const bias of level.biases) {
            assert.ok(bias >= -1 && bias <= 1);
        }
        for (const row of level.weights) {
            for (const w of row) {
                assert.ok(w >= -1 && w <= 1);
            }
        }
    }
});
