import {ChangeDetectionStrategy, Component} from '@angular/core';

@Component({
  selector: 'app-network-backdrop',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
      <!-- Logo-Matched Cyber-Luxury Nebula Fields (Cyan / Cobalt / Violet / Magenta) -->
      <div
        class="absolute -top-48 left-[-8%] h-[620px] w-[620px] rounded-full opacity-22 blur-[155px]"
        style="background: radial-gradient(circle, #00D4FF 0%, #2563EB 44%, transparent 72%);"
      ></div>
      <div
        class="absolute top-[24%] right-[-10%] h-[560px] w-[560px] rounded-full opacity-18 blur-[155px]"
        style="background: radial-gradient(circle, #F472B6 0%, #6D28D9 48%, transparent 74%);"
      ></div>
      <div
        class="absolute bottom-[-18%] left-[24%] h-[600px] w-[600px] rounded-full opacity-18 blur-[165px]"
        style="background: radial-gradient(circle, #7C3AED 0%, #172344 48%, transparent 75%);"
      ></div>

      <!-- Subtle Blockchain Mesh & Cyber Lattice -->
      <svg
        class="h-full w-full opacity-[0.22]"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
        viewBox="0 0 1440 900"
      >
        <defs>
          <linearGradient id="cf-node-a" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#00D4FF" stop-opacity="0.75" />
            <stop offset="50%" stop-color="#2563EB" stop-opacity="0.55" />
            <stop offset="100%" stop-color="#F472B6" stop-opacity="0.5" />
          </linearGradient>
          <linearGradient id="cf-node-b" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#7C3AED" stop-opacity="0.45" />
            <stop offset="100%" stop-color="#00D4FF" stop-opacity="0.7" />
          </linearGradient>
        </defs>

        <!-- Fine coordinate grid -->
        <g stroke="rgba(186, 230, 253, 0.08)" stroke-width="1">
          <line x1="0" y1="180" x2="1440" y2="180" />
          <line x1="0" y1="450" x2="1440" y2="450" />
          <line x1="0" y1="720" x2="1440" y2="720" />
          <line x1="240" y1="0" x2="240" y2="900" />
          <line x1="720" y1="0" x2="720" y2="900" />
          <line x1="1200" y1="0" x2="1200" y2="900" />
        </g>

        <!-- Starfield specks -->
        <g fill="#E2E8F0">
          <circle cx="84" cy="92" r="1.1" opacity="0.6" />
          <circle cx="210" cy="310" r="1.4" opacity="0.5" />
          <circle cx="342" cy="76" r="1" opacity="0.65" />
          <circle cx="520" cy="224" r="1.5" opacity="0.4" />
          <circle cx="670" cy="118" r="1.2" opacity="0.7" />
          <circle cx="890" cy="84" r="1.1" opacity="0.45" />
          <circle cx="1015" cy="340" r="1.5" opacity="0.55" />
          <circle cx="1180" cy="122" r="1.2" opacity="0.7" />
          <circle cx="1370" cy="214" r="1.3" opacity="0.5" />
          <circle cx="145" cy="780" r="1.3" opacity="0.55" />
          <circle cx="430" cy="695" r="1.1" opacity="0.45" />
          <circle cx="615" cy="812" r="1.5" opacity="0.6" />
          <circle cx="965" cy="740" r="1.2" opacity="0.65" />
          <circle cx="1285" cy="790" r="1.4" opacity="0.5" />
        </g>

        <!-- Blockchain node pathways -->
        <g fill="none" stroke-width="1.2">
          <path d="M120,210 L410,140 L720,260 L1080,170 L1320,290" stroke="url(#cf-node-a)" />
          <path d="M180,620 L490,510 L830,610 L1140,470 L1360,580" stroke="url(#cf-node-b)" />
          <path d="M410,140 L490,510" stroke="rgba(0,212,255,0.34)" stroke-dasharray="4 6" />
          <path d="M720,260 L830,610" stroke="rgba(124,58,237,0.34)" stroke-dasharray="4 6" />
          <path d="M1080,170 L1140,470" stroke="rgba(244,114,182,0.34)" stroke-dasharray="4 6" />
        </g>

        <!-- 3-Node Anchor Points -->
        <g>
          <circle cx="120" cy="210" r="3" fill="#00D4FF" />
          <circle cx="410" cy="140" r="3.5" fill="#2563EB" />
          <circle cx="720" cy="260" r="3" fill="#7C3AED" />
          <circle cx="1080" cy="170" r="3.5" fill="#F472B6" />
          <circle cx="1320" cy="290" r="3" fill="#00D4FF" />
          <circle cx="180" cy="620" r="3" fill="#00D4FF" />
          <circle cx="490" cy="510" r="3.5" fill="#7C3AED" />
          <circle cx="830" cy="610" r="3" fill="#F472B6" />
          <circle cx="1140" cy="470" r="3.5" fill="#2563EB" />
          <circle cx="1360" cy="580" r="3" fill="#00D4FF" />
        </g>
      </svg>
    </div>
  `,
})
export class NetworkBackdrop {}
