import { nextPower, type PedalAction } from '@/drive/pedals';

export type DriveState = { power: number; cruise: boolean };

export type DriveInput = {
  pedal: PedalAction;
  estop: boolean;
  autoStop: boolean;
  offline: boolean;
};

export function driveStep(state: DriveState, input: DriveInput): DriveState {
  if (input.estop || input.offline) return { power: 0, cruise: false };
  const cruise = state.cruise && !input.autoStop;
  let power = cruise ? state.power : nextPower(state.power, input.pedal);
  if (input.autoStop && power > 0) power = 0;
  return { power, cruise };
}

export function toggleCruise(state: DriveState, estop: boolean): DriveState {
  if (state.cruise) return { ...state, cruise: false };
  if (Math.round(state.power) > 0 && !estop) return { ...state, cruise: true };
  return state;
}
