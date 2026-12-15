const carCanvas = document.getElementById("carCanvas");
carCanvas.width = 200;
const networkCanvas = document.getElementById("networkCanvas");
networkCanvas.width = 300;

const carCtx = carCanvas.getContext("2d");
const networkCtx = networkCanvas.getContext("2d");

const aliveCountEl = document.getElementById("aliveCount");
const bestDistanceEl = document.getElementById("bestDistance");
const mutationSelectEl = document.getElementById("mutationSelect");
const pauseBtnEl = document.getElementById("pauseBtn");

const road = new Road(carCanvas.width / 2, carCanvas.width * 0.9);
const N = 100;

let cars = [];
let traffic = [];
let bestCar = null;
let paused = false;

function getMutationRate() {
    return mutationSelectEl ? parseFloat(mutationSelectEl.value) : 0.1;
}

function createTraffic() {
    return [
        new Car(road.getLaneCenter(1), -100, 30, 50, "DUMMY", 2, getRandomColor()),
        new Car(road.getLaneCenter(0), -300, 30, 50, "DUMMY", 2, getRandomColor()),
        new Car(road.getLaneCenter(2), -300, 30, 50, "DUMMY", 2, getRandomColor()),
        new Car(road.getLaneCenter(0), -500, 30, 50, "DUMMY", 2, getRandomColor()),
        new Car(road.getLaneCenter(1), -500, 30, 50, "DUMMY", 2, getRandomColor()),
        new Car(road.getLaneCenter(1), -700, 30, 50, "DUMMY", 2, getRandomColor()),
        new Car(road.getLaneCenter(2), -700, 30, 50, "DUMMY", 2, getRandomColor()),
    ];
}

function generateCars(count) {
    const generated = [];
    for (let i = 1; i <= count; i++) {
        generated.push(new Car(road.getLaneCenter(1), 100, 30, 50, "AI"));
    }
    return generated;
}

function initPopulation() {
    cars = generateCars(N);
    traffic = createTraffic();
    bestCar = cars[0];
    const savedBrain = localStorage.getItem("bestBrain");
    if (savedBrain) {
        const rate = getMutationRate();
        for (let i = 0; i < cars.length; i++) {
            cars[i].brain = JSON.parse(savedBrain);
            if (i !== 0) {
                NeuralNetwork.mutate(cars[i].brain, rate);
            }
        }
    }
}

function save() {
    localStorage.setItem("bestBrain", JSON.stringify(bestCar.brain));
}

function discard() {
    localStorage.removeItem("bestBrain");
}

function togglePause() {
    paused = !paused;
    if (pauseBtnEl) {
        pauseBtnEl.textContent = paused ? "▶️ Resume" : "⏸️ Pause";
    }
}

function restartGeneration() {
    initPopulation();
}

initPopulation();
requestAnimationFrame(animate);

function animate(time) {
    if (!paused) {
        for (let i = 0; i < traffic.length; i++) {
            traffic[i].update(road.borders, []);
        }
        for (let i = 0; i < cars.length; i++) {
            cars[i].update(road.borders, traffic);
        }
        bestCar = cars.find(
            (c) => c.y === Math.min(...cars.map((car) => car.y))
        );
    }

    if (aliveCountEl) {
        aliveCountEl.textContent = String(cars.filter((c) => !c.damaged).length);
    }
    if (bestDistanceEl && bestCar) {
        bestDistanceEl.textContent = String(Math.max(0, Math.round(100 - bestCar.y)));
    }

    carCanvas.height = window.innerHeight;
    networkCanvas.height = window.innerHeight;

    carCtx.save();
    carCtx.translate(0, -bestCar.y + carCanvas.height * 0.7);

    road.draw(carCtx);
    for (let i = 0; i < traffic.length; i++) {
        traffic[i].draw(carCtx);
    }
    carCtx.globalAlpha = 0.2;
    for (let i = 0; i < cars.length; i++) {
        cars[i].draw(carCtx);
    }
    carCtx.globalAlpha = 1;
    bestCar.draw(carCtx, true);

    carCtx.restore();

    networkCtx.lineDashOffset = -time / 50;
    Visualizer.drawNetwork(networkCtx, bestCar.brain);
    requestAnimationFrame(animate);
}
