const canvas = document.createElement('canvas');
document.body.appendChild(canvas);
const ctx = canvas.getContext('2d');
function resize() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
window.addEventListener('resize', resize); resize();

const MAP_SIZE = 10000, GRID_SIZE = 60, CAMERA_ZOOM = 0.85, PARRY_WINDOW = 140;
const DAY_SPEED = 0.00018;
const RELOAD_TIMES = { fists: 450, axe: 850, pickaxe: 950, katana: 600, food: 300, meat: 350, cooked_meat: 350, potion: 300 };

const ITEM_DEFS = {
  axe: { name: 'Hacha', stackable: false }, pickaxe: { name: 'Pico', stackable: false }, katana: { name: 'Katana', stackable: false },
  wood: { name: 'Madera', stackable: true }, stone: { name: 'Piedra', stackable: true }, gold: { name: 'Oro', stackable: true },
  food: { name: 'Fruta', stackable: true }, meat: { name: 'Carne', stackable: true }, cooked_meat: { name: 'Asado', stackable: true }, potion: { name: 'Poción', stackable: true },
  cap: { name: 'Cazador', stackable: false, isHelmet: true },
  viking: { name: 'Vikingo', stackable: false, isHelmet: true },
  knight: { name: 'Caballero', stackable: false, isHelmet: true },
  samurai: { name: 'Samurái', stackable: false, isHelmet: true }
};

let camX = MAP_SIZE / 2, camY = MAP_SIZE / 2, gameState = 'menu', playerName = 'Superviviente';
let dayTime = 0.25, animClock = 0, mouseX = 0, mouseY = 0;
let isLeftDown = false, isRightDown = false;
const keys = {};

const player = {
  x: MAP_SIZE / 2, y: MAP_SIZE / 2, radius: 26, handRadius: 9,
  skinColor: '#f5cba7', outlineColor: '#333', outlineWidth: 3.5,
  angle: 0, baseSpeed: 6.8, hp: 100, maxHp: 100,
  isAttacking: false, attackProgress: 0, attackSpeed: 0.15, attackHand: 'right', lastAttackTime: 0,
  isBlocking: false, blockStartTime: 0
};

const effects = new Array();
function lerpColor(c1, c2, t) {
  return 'rgb(' + Math.round(c1.at(0) + (c2.at(0) - c1.at(0)) * t) + ',' + Math.round(c1.at(1) + (c2.at(1) - c1.at(1)) * t) + ',' + Math.round(c1.at(2) + (c2.at(2) - c1.at(2)) * t) + ')';
}
