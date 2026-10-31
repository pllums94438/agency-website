import { PinnedSteps } from '@/components/motion/PinnedSteps';
import { Stagger } from '@/components/motion/Stagger';
import { StaggerItem } from '@/components/motion/StaggerItem';
import { SectionHeading } from '@/components/sections/shared/SectionHeading';
import { home } from '@/content/home';
import { process } from '@/content/process';
import { icons } from '@/lib/icons';

// §3.2 section 4: pinned on desktop, steps advance with the scroll (PinnedSteps, GSAP); below
// 1024px or under reduced motion a plain grid whose steps fade up (Stagger, Motion).
export function Process() {
  const { eyebrow, title, description } = home.process;

  return (
    <section className="border-y border-border bg-surface/30">
      <PinnedSteps className="container-page py-24 md:py-32">
        <SectionHeading eyebrow={eyebrow} title={title} description={description} />
        <Stagger
          as="ol"
          className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4"
        >
          {process.map((step, index) => {
            const Icon = icons[step.icon];
            return (
              <StaggerItem key={step.title} className="flex flex-col bg-bg p-7 md:p-8">
                <div data-step className="contents">
                  <div className="flex items-center gap-3">
                    <span data-step-number className="font-mono text-sm text-brand">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span aria-hidden="true" className="relative h-px flex-1 bg-border">
                      <span
                        data-step-fill
                        className="absolute inset-0 origin-left bg-brand [transform:scaleX(0)]"
                      />
                    </span>
                    <Icon className="size-5 text-fg-muted" aria-hidden="true" />
                  </div>
                  <h3 className="mt-8 font-heading text-2xl font-semibold tracking-tight">
                    {step.title}
                  </h3>
                  <p className="mt-3 text-pretty text-fg-muted">{step.description}</p>
                </div>
              </StaggerItem>
            );
          })}
        </Stagger>
      </PinnedSteps>
    </section>
  );
}
