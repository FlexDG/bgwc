/**
 * Time for everything that moves by itself: leaves, clouds, people. It stands still while the visitor has paused the
 * motion, and always starts at 0, which is also the moment the poster was taken. Shaders read it as a uniform.
 */
export const clock = { value: 0 };
