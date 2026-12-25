import * as THREE from 'three';

const STAND_UP = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2);
const euler = new THREE.Euler();

/**
 * How a prop in hand faces the visitor. One that lies on the desk is stood up first:
 * turning it then shows its back, instead of spinning it upside down.
 */
export function heldRotation(
  out: THREE.Quaternion,
  base: THREE.Euler,
  liesFlat: boolean,
  turn: number,
  tilt: number,
): THREE.Quaternion {
  out.setFromEuler(euler.set(base.x + tilt, base.y + turn, base.z));
  return liesFlat ? out.multiply(STAND_UP) : out;
}
