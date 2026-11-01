import { domAnimation } from 'motion/react';

// Loaded asynchronously by MotionProvider so Motion's animation features stay out of the
// first-load JS (§10 Phase 5 home JS ceiling).
export default domAnimation;
