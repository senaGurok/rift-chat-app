// RISK: 🟢 LOW
import { HardwareProfile } from './types';

/**
 * Detects the operating system and browser environment.
 */
const detectPlatform = (): Pick<HardwareProfile, 'platform' | 'browser'> => {
  const ua = navigator.userAgent.toLowerCase();
  
  let platform: HardwareProfile['platform'] = 'unknown';
  if (ua.includes('win')) platform = 'windows';
  else if (ua.includes('mac')) platform = 'mac';
  else if (ua.includes('linux')) platform = 'linux';
  else if (ua.includes('iphone') || ua.includes('ipad')) platform = 'ios';
  else if (ua.includes('android')) platform = 'android';

  let browser: HardwareProfile['browser'] = 'unknown';
  if (ua.includes('firefox')) browser = 'firefox';
  else if (ua.includes('edg')) browser = 'edge';
  else if (ua.includes('chrome')) browser = 'chrome'; // Check chrome after edge
  else if (ua.includes('safari')) browser = 'safari';

  return { platform, browser };
};

/**
 * Analyzes audio output devices to detect headphones.
 * Note: Requires device enumeration permission to see labels.
 */
export const analyzeAudioEnvironment = async (): Promise<HardwareProfile> => {
  const { platform, browser } = detectPlatform();
  let isHeadphone = false;
  let isBluetooth = false;

  try {
    const devices = await navigator.mediaDevices.enumerateDevices();
    const outputs = devices.filter(d => d.kind === 'audiooutput');

    // If we have labels (permission granted)
    if (outputs.length > 0 && outputs[0].label !== '') {
      // Check all outputs, but prioritize the 'default' one if we could verify active sink
      // For now, if ANY connected output looks like headphones, we assume safer defaults or ask user.
      // Ideally, we check the one actively used.
      
      const headphoneKeywords = ['headphone', 'headset', 'earphone', 'airpods', 'buds', 'freebuds', 'wh-1000', 'quietcomfort'];
      const bluetoothKeywords = ['bluetooth', 'wireless', 'hands-free', 'bose', 'jbl', 'sony'];

      // Simple heuristic: If default device has these keywords
      const defaultDevice = outputs.find(d => d.deviceId === 'default') || outputs[0];
      const label = defaultDevice.label.toLowerCase();

      if (headphoneKeywords.some(k => label.includes(k))) {
        isHeadphone = true;
      }
      
      if (bluetoothKeywords.some(k => label.includes(k))) {
        isBluetooth = true;
      }
    }
  } catch (e) {
    console.warn("Hardware analysis failed:", e);
  }

  // Determine Latency Strategy
  let suggestedLatency: 'interactive' | 'balanced' = 'interactive';
  
  // Bluetooth devices often struggle with ultra-low latency buffers
  if (isBluetooth) suggestedLatency = 'balanced';
  
  // Android devices are notorious for audio glitching at low latency
  if (platform === 'android') suggestedLatency = 'balanced';

  console.log(`[Rift Audio] Hardware Profile: ${platform}/${browser} | Headphone: ${isHeadphone} | BT: ${isBluetooth}`);

  return {
    isHeadphone,
    isBluetooth,
    platform,
    browser,
    suggestedLatency,
    canUseWorklet: !!(window.AudioContext && (window as any).AudioWorklet)
  };
};
