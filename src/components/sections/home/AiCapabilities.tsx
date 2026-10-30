import { SectionHeading } from '@/components/sections/shared/SectionHeading';
import { home } from '@/content/home';
import { icons } from '@/lib/icons';

const SIZE = 400;
const CENTER = SIZE / 2;
const RADIUS = 125;

// §3.2 section 5. Static SVG diagram; Phase 4 lights the nodes up in sequence with GSAP.
export function AiCapabilities() {
  const { eyebrow, title, description, capabilities, diagramCenter } = home.ai;
  const nodes = capabilities.map((capability, index) => {
    const angle = ((-90 + index * (360 / capabilities.length)) * Math.PI) / 180;
    return {
      label: capability.title,
      x: CENTER + RADIUS * Math.cos(angle),
      y: CENTER + RADIUS * Math.sin(angle),
    };
  });

  return (
    <section className="container-page py-24 md:py-32">
      <div className="grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <div>
          <SectionHeading eyebrow={eyebrow} title={title} description={description} />
          <ul className="mt-12 grid gap-x-8 gap-y-8 sm:grid-cols-2">
            {capabilities.map((capability) => {
              const Icon = icons[capability.icon];
              return (
                <li key={capability.title} className="flex gap-4">
                  <Icon className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden="true" />
                  <div>
                    <h3 className="font-heading text-lg font-semibold tracking-tight">
                      {capability.title}
                    </h3>
                    <p className="mt-1 text-sm text-pretty text-fg-muted">
                      {capability.description}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="relative mx-auto w-full max-w-md">
          <div aria-hidden="true" className="absolute inset-0 rounded-full bg-glow blur-2xl" />
          <svg
            viewBox={`0 0 ${SIZE} ${SIZE + 20}`}
            role="img"
            aria-label={`${diagramCenter} connected to ${capabilities.map((c) => c.title).join(', ')}`}
            className="relative w-full"
          >
            <circle
              cx={CENTER}
              cy={CENTER}
              r={RADIUS}
              className="fill-none stroke-border"
              strokeDasharray="4 6"
            />
            {nodes.map((node) => (
              <line
                key={`edge-${node.label}`}
                x1={CENTER}
                y1={CENTER}
                x2={node.x}
                y2={node.y}
                className="stroke-border"
                strokeWidth={1}
              />
            ))}
            {nodes.map((node) => (
              <g key={node.label}>
                <circle cx={node.x} cy={node.y} r={9} className="fill-surface stroke-brand" />
                <circle cx={node.x} cy={node.y} r={3} className="fill-brand" />
                <text
                  x={node.x}
                  y={node.y + 28}
                  textAnchor="middle"
                  className="fill-fg-muted font-mono text-[11px]"
                >
                  {node.label}
                </text>
              </g>
            ))}
            <circle cx={CENTER} cy={CENTER} r={34} className="fill-surface stroke-brand" />
            <circle cx={CENTER} cy={CENTER} r={44} className="fill-none stroke-brand/30" />
            <text
              x={CENTER}
              y={CENTER + 4}
              textAnchor="middle"
              className="fill-fg font-heading text-[13px] font-semibold"
            >
              {diagramCenter}
            </text>
          </svg>
        </div>
      </div>
    </section>
  );
}
