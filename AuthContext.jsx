@keyframes fcp-spin { to { transform: rotate(360deg); } }
@keyframes fcp-pulse { 0%, 100% { opacity: .35; transform: scale(.9); } 50% { opacity: 1; transform: scale(1.05); } }
@keyframes fcp-rise { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
.fcp-scroll::-webkit-scrollbar { width: 0; height: 0; }
.fcp-tap { transition: transform .1s, background .15s, box-shadow .15s; }
.fcp-tap:active { transform: scale(.97); }
