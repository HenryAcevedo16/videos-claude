// preparar.py junta esto con esbuild en libs.js: THREE (mundo 3D) y PJ (personajes 2D).
import * as THREE from 'three';
import * as personajes from '../../motor2d/personajes/starrpark.mjs';
import { poseEn } from '../../motor2d/personajes/base.mjs';

window.THREE = THREE;
window.PJ = { ...personajes, poseEn };
