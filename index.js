import * as THREE from "three";
import * as dat from "dat.gui";
import { OrbitControls } from "three/examples/jsm/Addons.js";
import { SimplexNoise } from "three/addons/math/SimplexNoise.js";
import { Line2 } from "three/addons/lines/Line2.js";
import { LineMaterial } from "three/addons/lines/LineMaterial.js";
import { LineGeometry } from "three/addons/lines/LineGeometry.js";
const simplex = new SimplexNoise();

//-----RENDERER------
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setAnimationLoop(loop);
//-------------------

//-----CAMERA--------
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.set(2, 1, 5);
const orbit = new OrbitControls(camera, renderer.domElement);
orbit.update();
//-------------------

//-----SCENE---------
const scene = new THREE.Scene();
scene.background = new THREE.Color("rgba(14, 14, 14, 1)");
document.body.appendChild(renderer.domElement);

window.addEventListener("resize", (event) => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});
//-------------------

//------GUI----------
const gui = new dat.GUI();

const options = {
  numLines: 100,
  lineLength: 24,
  lineSpacing: 0.2,
  lineVertices: 200,
  lines1Color: 0xc2c2c2,
  lines2Color: 0x64fa8c,
  lines1Width: 2,
  lines2Width: 1,
  lines1AnimationIntensity: 0.5,
  lines2AnimationIntensity: 0.9,
};

gui.add(options, "numLines", 0, 1000).onChange(createLines);
gui.add(options, "lineLength", 0, 1000).onChange(createLines);
gui.add(options, "lineSpacing", 0, 10).onChange(createLines);
gui.add(options, "lineVertices", 0, 1000).onChange(createLines);
gui.add(options, "lines1AnimationIntensity", 0.1, 10);
gui.add(options, "lines2AnimationIntensity", 0.1, 10);
gui.addColor(options, "lines1Color").onChange(function (e) {
  material1.color.set(e);
});
gui.addColor(options, "lines2Color").onChange(function (e) {
  material2.color.set(e);
});
gui.add(options, "lines1Width", 0.5, 10).onChange(function (e) {
  material1.linewidth = e;
});
gui.add(options, "lines2Width", 0.5, 10).onChange(function (e) {
  material2.linewidth = e;
});

const axesHelper = new THREE.AxesHelper(3);
scene.add(axesHelper);
//---------------------

//------MATERIALS------

const material1 = new LineMaterial({
  color: options.lines1Color,
  linewidth: options.lines1Width,
});
const material2 = new LineMaterial({
  color: options.lines2Color,
  linewidth: options.lines2Width,
});
material1.resolution.set(window.innerWidth, window.innerHeight);
material2.resolution.set(window.innerWidth, window.innerHeight);
//---------------------

const waveLines = [];
const colorLines = [];

function createLines() {
  waveLines.forEach((line) => {
    scene.remove(line);
    line.geometry.dispose();
  });
  colorLines.forEach((line) => {
    scene.remove(line);
    line.geometry.dispose();
  });

  waveLines.length = 0;
  colorLines.length = 0;

  //grayscale lines
  for (var i = 0; i < options.numLines; i++) {
    const points = [];

    for (var j = 0; j < options.lineVertices; j++) {
      let x =
        (j / (options.lineVertices - 1)) * options.lineLength -
        options.lineLength / 2;
      let y = (i - options.numLines / 2) * options.lineSpacing;
      let z = 0;
      points.push(x, y, z);
    }

    let geometry = new LineGeometry().setPositions(points);

    let line = new Line2(geometry, material1);
    line.rotation.x = -Math.PI / 2;
    line.userData = { lineIndex: i };
    waveLines.push(line);
    scene.add(line);
  }

  //colored lines
  for (let i = 0; i < options.numLines; i++) {
    const points = [];

    for (let j = 0; j < options.lineVertices; j++) {
      let x =
        (j / (options.lineVertices - 1)) * options.lineLength -
        options.lineLength / 2;
      let y = (i - options.numLines / 2) * options.lineSpacing;
      let z = 10;
      points.push(x, y, z);
    }

    let geometry = new LineGeometry().setPositions(points);

    let line = new Line2(geometry, material2);
    line.rotation.x = -Math.PI / 2;
    line.userData = { lineIndex: i };
    colorLines.push(line);
    scene.add(line);
  }
}

createLines();

function loop(t) {
  const grayValue = Math.sin(t * 0.001) * 0.25 + 0.7;

  material1.color.setRGB(grayValue, grayValue, grayValue);
  // material2.color.setRGB(grayValue, 0.949, grayValue);

  waveLines.forEach((waveLine, index) => {
    const points = [];

    //Wave animation
    for (let j = 0; j < options.lineVertices; j++) {
      const x =
        (j / (options.lineVertices - 1)) * options.lineLength -
        options.lineLength / 2;
      const y = (index - options.numLines / 2) * options.lineSpacing;
      const z =
        options.lines1AnimationIntensity *
        simplex.noise3d(x / 2, y / 2, t / 3000);

      points.push(x, y, z);
    }

    waveLine.geometry.setPositions(points);
  });

  colorLines.forEach((waveLine, index) => {
    const points = [];

    //Wave animation
    for (let j = 0; j < options.lineVertices; j++) {
      const x =
        (j / (options.lineVertices - 1)) * options.lineLength -
        options.lineLength / 2;
      const y = (index - options.numLines / 2) * options.lineSpacing - 0.25;
      const z =
        options.lines2AnimationIntensity *
          simplex.noise3d(x / 2, y / 2, t / 3000) -
        0.4;
      points.push(x, y, z);
    }

    waveLine.geometry.setPositions(points);
  });
  renderer.render(scene, camera);
}
