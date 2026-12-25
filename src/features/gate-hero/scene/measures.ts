// The few measurements the page needs before the 3D code has loaded. The rest of the building is in blueprint.ts.
export type Span = readonly [from: number, to: number];

/** Assumed: the photo does not show the entrance. Centred on the gate so the way in is straight. */
export const doorway = { x: [-2.3, -0.8] as Span, y: [0, 2] as Span, z: -1.25 };

/** The street lies one kerb lower than the pavement, which ends at KERB. */
export const STREET_Y = -0.14;
export const KERB = 2.78;

/** What the camera keeps in frame. Trees may reach past it. */
export const frameBounds = { x: [-7.5, 7.15] as Span, y: [-0.1, 7.85] as Span, z: [-0.3, 2.1] as Span };
