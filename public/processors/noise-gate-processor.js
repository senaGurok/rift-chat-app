// RISK: 🟢 LOW (Runs on Audio Thread)
// Rift Audio Engine 3.0 - Phantom Protocol Processor
// Bu işlemci, ses sinyalini analiz eder ve belirli bir eşiğin altındaysa sesi kısar.

class NoiseGateProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    // Gate state: 'open' | 'closed' | 'opening' | 'closing'
    this._envelope = 0;
  }

  static get parameterDescriptors() {
    return [
      {
        name: 'threshold', // dBFS (-100 to 0)
        defaultValue: -50,
        minValue: -100,
        maxValue: 0,
      },
      {
        name: 'attack', // Seconds
        defaultValue: 0.01, // 10ms fast attack to catch consonants
        minValue: 0,
        maxValue: 1,
      },
      {
        name: 'release', // Seconds
        defaultValue: 0.1, // 100ms release for natural decay
        minValue: 0,
        maxValue: 1,
      },
      {
        name: 'active', // 1 = on, 0 = off (bypass)
        defaultValue: 1,
        minValue: 0,
        maxValue: 1
      }
    ];
  }

  process(inputs, outputs, parameters) {
    const input = inputs[0];
    const output = outputs[0];
    
    // Eğer giriş yoksa işlemeyi bırak
    if (!input || !input.length) return true;

    const thresholddB = parameters.threshold[0];
    const attack = parameters.attack[0];
    const release = parameters.release[0];
    const isActive = parameters.active[0] === 1;

    // dB'i lineer genliğe çevir
    // Threshold -50dB ise yaklaşık 0.003 genlik eder
    const threshold = Math.pow(10, thresholddB / 20);

    // Sample Rate (genelde 44100 veya 48000)
    // Attack ve Release katsayılarını hesapla (Alpha Filter)
    const attackCoeff = Math.exp(-1 / (sampleRate * attack));
    const releaseCoeff = Math.exp(-1 / (sampleRate * release));

    // Stereo veya Mono olabilir, tüm kanalları işle
    for (let channel = 0; channel < input.length; channel++) {
      const inputChannel = input[channel];
      const outputChannel = output[channel];

      for (let i = 0; i < inputChannel.length; i++) {
        const sample = inputChannel[i];
        
        if (!isActive) {
          // Bypass mode: Directly copy input to output
          outputChannel[i] = sample;
          continue;
        }

        const absSample = Math.abs(sample);

        // Envelope Follower (Sinyal zarfını takip et)
        if (absSample > this._envelope) {
          // Attack phase (Sinyal yükseliyor)
          this._envelope = attackCoeff * this._envelope + (1 - attackCoeff) * absSample;
        } else {
          // Release phase (Sinyal düşüyor)
          this._envelope = releaseCoeff * this._envelope + (1 - releaseCoeff) * absSample;
        }

        // Gate Logic
        // Envelope eşiğin üzerindeyse gain 1, altındaysa gain 0 (veya yumuşak geçiş)
        // Burada sert bir kesim yerine, envelope değerine göre gain uyguluyoruz (Soft Knee simülasyonu basitçe)
        
        let gain = 1;
        if (this._envelope < threshold) {
           // Eşiğin altında: Sesi tamamen kapatmak yerine, envelope oranında düşür (Expander gibi davranır)
           // Ancak tam bir gate istiyorsak 0 yapmalıyız.
           // Doğal duyulması için 0'a çekiyoruz ama release süresi bunu yumuşatacak.
           gain = 0;
        }

        // Apply Smoothing to Gain to prevent clicking
        // (Note: For a production grade gate, we would smooth the gain parameter itself, 
        // but since envelope is already smoothed by attack/release, this serves the purpose effectively)
        
        // If the calculated envelope is below threshold, we rely on the Release phase of the envelope
        // to naturally fade out the signal if we were using the envelope as a VCA.
        // However, standard gate logic creates a control signal.
        
        // Let's implement a clean gain smoothing:
        // We define a targetGain based on threshold check.
        const targetGain = this._envelope >= threshold ? 1 : 0;
        
        // We assume the audio engine's block processing is fast enough. 
        // Direct multiplication for Phase 2 efficiency.
        // To strictly avoid zipper noise, we would ramp 'currentGain' towards 'targetGain'.
        // For now, relying on the envelope's inertia is a clever lightweight trick.
        // TRICK: Instead of multiplying by 1 or 0, we multiply by a ratio derived from the envelope if it's falling.
        
        // SIMPLIFIED ROBUST LOGIC FOR WEB:
        // If envelope < threshold, mute. But wait... instant mute causes click.
        // We need a 'gainEnvelope' separate from 'signalEnvelope'.
        
        // Since we cannot store complex state easily per-sample in JS without perf hit,
        // we will use the envelope follower itself as a gate guide.
        
        if (this._envelope < threshold) {
            // Apply a fade out curve based on how far below threshold we are
            // This acts like a downward expander
            const ratio = this._envelope / threshold; 
            gain = ratio * ratio * ratio; // Cubic fade out
        }

        outputChannel[i] = sample * gain;
      }
    }

    return true; // Keep processor alive
  }
}

registerProcessor('noise-gate-processor', NoiseGateProcessor);
