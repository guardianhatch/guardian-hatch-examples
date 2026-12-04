// TypeScript types for the Guardian Hatch iframe messages.
// Lite plays 'junk' (Dud) and 'common'. Other grades and fields are accepted:
// Lite plays Common instead and reports what you asked for in hatch:end.
//
// MIT License (see LICENSE in the top folder of these examples).

/** Grade keys. Lite plays 'junk' and 'common'. 'dud' is the same as 'junk'. */
export type HatchGrade = 'junk' | 'dud' | 'common' | 'rare' | 'legend' | 'mythic';

/** Grades that can come back in hatch:end. Lite sends 'junk' or 'common'. */
export type HatchPlayedGrade = 'junk' | 'common' | 'rare' | 'legend' | 'mythic';

/** Sound cue names. Lite sends 'break', 'appear', 'crow' (Dud only) and 'end'. */
export type HatchCueName = 'land' | 'strike' | 'break' | 'appear' | 'crow' | 'end';

// ---------- your page -> cutscene ----------

export interface HatchPlayMessage {
  type: 'hatch:play';
  /** Which cutscene to play. With no other fields, the last cutscene replays. */
  grade?: HatchGrade;
  /** After the end, the rooster turns slowly in place. Common only. */
  spin?: boolean;
  /** 'default' plays the rooster for this one play when you have set your own model. */
  model?: 'default';
  /** Full version: Legendary theme 1-5. Without a grade it asks for Legendary. */
  beast?: number;
  /** Full version only. Lite ignores it. */
  length?: 'full' | 'short';
  /** Full version, Rare only. Lite ignores it. */
  tease?: boolean;
}

export interface HatchSkipMessage {
  /** Jump to the end pose. The end signal is still sent once. */
  type: 'hatch:skip';
}

export interface HatchModelMessage {
  /** Your own static GLB (beta). Send it with no url to go back to the rooster. */
  type: 'hatch:model';
  /** GLB address. A relative url is resolved from the cutscene file's folder. */
  url?: string;
  /** Default 0.8, range 0.4-1.1. */
  height?: number;
  /** Default 0, range -0.2 to 0.2. */
  footY?: number;
  /** Default 0.4, range 0-1. */
  gloss?: number;
  /** Degrees. Default 0, range -180 to 180. */
  yaw?: number;
}

export type HatchInboundMessage = HatchPlayMessage | HatchSkipMessage | HatchModelMessage;

// ---------- cutscene -> your page ----------

export interface HatchReadyMessage {
  /** Loaded and ready to play. Sent once. Messages sent before it are ignored. */
  type: 'hatch:ready';
}

export interface HatchCueMessage {
  type: 'hatch:cue';
  cue: HatchCueName;
  /** The cutscene's own clock, in seconds. */
  t: number;
  /** Seconds after play started, at normal speed. Use it for sound. */
  real: number;
  /** Strike index 0-4 (full version). */
  i?: number;
}

export interface HatchEndMessage {
  /** The cutscene finished or was skipped. Sent once per play. */
  type: 'hatch:end';
  /** The grade that played. */
  grade: HatchPlayedGrade;
  /** Legendary theme 1-5. Always 0 in Lite. */
  beast: number;
  /** Always 'short' in Lite. */
  length: 'full' | 'short' | 'tease';
  model: 'custom' | 'default';
  /** The grade you asked for, when it was not in the file and another one played. */
  requested?: string;
  /** The theme you asked for, when it was not in the file. */
  requestedBeast?: number;
  /** 'tease', when you asked for the tease together with a grade that was not in the file. */
  requestedLength?: 'tease';
  /** true in Lite. */
  lite?: true;
  /** true in other partial bundles. */
  partial?: true;
}

export interface HatchModelReadyMessage {
  type: 'hatch:model:ready';
}

export interface HatchModelErrorMessage {
  type: 'hatch:model:error';
  message: string;
}

export type HatchOutboundMessage =
  | HatchReadyMessage
  | HatchCueMessage
  | HatchEndMessage
  | HatchModelReadyMessage
  | HatchModelErrorMessage;
