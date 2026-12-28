export function nextRandom(s             )        {let x=s.rng|0;x^=x<<13;x^=x>>>17;x^=x<<5;s.rng=x>>>0;return s.rng/4294967296}
export function pick   (s             ,xs    )  {return xs[Math.floor(nextRandom(s)*xs.length)] }
