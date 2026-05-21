// RISK: 🟢 LOW
// Generates synthetic Impulse Responses for the ConvolverNode (Reverb)
// This avoids loading heavy .wav files for reverb.

export const createImpulseResponse = (audioCtx: AudioContext, duration: number, decay: number, reverse: boolean = false): AudioBuffer => {
  const sampleRate = audioCtx.sampleRate;
  const length = sampleRate * duration;
  const impulse = audioCtx.createBuffer(2, length, sampleRate);
  const left = impulse.getChannelData(0);
  const right = impulse.getChannelData(1);

  for (let i = 0; i < length; i++) {
    const n = reverse ? length - i : i;
    // Generate white noise
    let noise = (Math.random() * 2 - 1);
    
    // Apply exponential decay curve
    // The decay parameter controls how fast the sound dies out
    const attenuation = Math.pow(1 - n / length, decay);
    
    // Apply the curve to the noise
    left[i] = noise * attenuation;
    right[i] = noise * attenuation;
  }

  return impulse;
};
