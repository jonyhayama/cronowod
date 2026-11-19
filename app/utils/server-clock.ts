export interface ClockSample {
  sentAtMs: number
  serverMs: number
  receivedAtMs: number
}

const roundTripMsOf = ({ sentAtMs, receivedAtMs }: ClockSample) => receivedAtMs - sentAtMs

const tightestSampleOf = (samples: ClockSample[]) =>
  samples.reduce((tightest, sample) => roundTripMsOf(sample) < roundTripMsOf(tightest) ? sample : tightest)

const sampleOffsetMsOf = ({ sentAtMs, serverMs, receivedAtMs }: ClockSample) => serverMs - (sentAtMs + receivedAtMs) / 2

export const clockOffsetMsOf = (samples: ClockSample[]) => Math.round(sampleOffsetMsOf(tightestSampleOf(samples)))
