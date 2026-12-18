// LOW LEDGER entry point: canvas setup, career load, screenshot staging.
import { newState } from './state.js';
import { render } from './render.js';
import { attachInput, doAction } from './input.js';
import { loadCareer } from './storage.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
canvas.width = 1280;
canvas.height = 720;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
const state = newState(seed);
const shot = params.get('shot');
if (shot) stageShot(state, shot);
else loadCareer(state);

const redraw = () => render(ctx, state);
attachInput(canvas, state, redraw);
redraw();

// Handles for headless verification: drive real actions, read real state.
window.__lowLedger = { state, doAction: (id) => doAction(state, id, redraw), redraw };
