export const filmGrain = `
@keyframes film-grain {
  0%, 100% { transform: translate(0, 0); }
  10% { transform: translate(-1%, -1%); }
  20% { transform: translate(1%, 1%); }
  30% { transform: translate(-1%, 1%); }
  40% { transform: translate(1%, -1%); }
  50% { transform: translate(-1%, 0); }
  60% { transform: translate(1%, 0); }
  70% { transform: translate(0, 1%); }
  80% { transform: translate(0, -1%); }
  90% { transform: translate(1%, 1%); }
}
`

export const letterboxIn = `
@keyframes letterbox-in {
  0% {
    clip-path: inset(0 0 0 0);
  }
  100% {
    clip-path: inset(8% 0 8% 0);
  }
}
`

export const fadeToBlack = `
@keyframes fade-to-black {
  0% { opacity: 1; }
  100% { opacity: 0; background-color: #000; }
}
`

export const kenBurns = `
@keyframes ken-burns {
  0% {
    transform: scale(1) translate(0, 0);
  }
  50% {
    transform: scale(1.08) translate(-1%, -1%);
  }
  100% {
    transform: scale(1.12) translate(1%, 0.5%);
  }
}
`
