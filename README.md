# Self-Driving Car Neural Simulation

A dependency-free JavaScript simulation of autonomous vehicles navigating multi-lane traffic using 2D ray-casting distance sensors, polygon collision geometry, and an evolutionary `[5, 6, 4]` feedforward neural network with live weight/activation visualization.

> **Attribution:** Core simulation mechanics (`Car`, `Sensor`, `Road`, `NeuralNetwork`, `Visualizer`) are built on Radu Mariescu-Istodor's *"Self-Driving Car with JavaScript"* foundation, extended with live HUD telemetry, configurable mutation rate, pause/next-generation controls, unit tests, and CI.

## Architecture

| Component | File(s) | Role |
|---|---|---|
| Sensor Ray-Casting | `sensor.js`, `utils.js` | Casts 5 forward rays (`90°` spread, `150px` range) and computes normalized intersection offsets against road borders and traffic polygons |
| Neural Policy | `network.js` | Feedforward MLP (`5 -> 6 -> 4`) with threshold step activations controlling `[forward, left, right, reverse]` and linear-interpolation weight mutation |
| Physics & Collision | `car.js`, `road.js` | Kinematic acceleration/friction, rotated corner polygon generation, and separating segment intersection checks |
| Live Visualizer & HUD | `visualizer.js`, `main.js`, `index.html` | Real-time neural weight/bias graph, surviving-agent counter, distance traveled, mutation rate selector, and `localStorage` genome persistence |

## Running Locally

Open `index.html` in a browser or serve the directory over HTTP:

```bash
python -m http.server 8000
```

Visit `http://localhost:8000`. Use **Save** (`💾`) to persist the leading car's weights, adjust **Mutation**, and click **Next Gen** (`🔄`) to evolve subsequent populations.

## Running Tests

Requires Node.js 18+ (no external packages needed):

```bash
node --test tests/simulation.test.js
```
