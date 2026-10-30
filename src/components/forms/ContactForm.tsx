'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRightIcon, ChevronDownIcon, CircleCheckIcon, LoaderIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { type FieldPath, useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { contact } from '@/content/contact';
import { services } from '@/content/services';
import { cn } from '@/lib/utils';
import {
  BUDGET_OPTIONS,
  type ContactData,
  type ContactInput,
  contactSchema,
  SERVICE_OPTIONS,
  TIMELINE_OPTIONS,
} from '@/schemas/contact';

type Status = 'idle' | 'error' | 'rate-limited' | 'success';

const copy = contact.form;
const fieldClass = 'h-11 px-3.5';
const selectClass =
  'h-11 w-full appearance-none rounded-lg border border-input bg-transparent px-3.5 pr-10 text-base outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 md:text-sm dark:bg-input/30 [&>option]:bg-bg';

const serviceLabel = (value: (typeof SERVICE_OPTIONS)[number]) =>
  services.find((s) => s.slug === value)?.title ?? copy.otherService;

// §8: client validation with the shared zod schema, then POST /api/contact. On success the form
// is replaced in place (no navigation).
export function ContactForm() {
  const [status, setStatus] = useState<Status>('idle');
  const successRef = useRef<HTMLDivElement>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput, unknown, ContactData>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: '', email: '', company: '', message: '', website: '' },
  });

  useEffect(() => {
    if (status === 'success') successRef.current?.focus();
  }, [status]);

  const onSubmit = async (data: ContactData) => {
    setStatus('idle');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (response.ok) return setStatus('success');
      if (response.status === 429) return setStatus('rate-limited');
      if (response.status === 400) {
        const { errors: fieldErrors } = (await response.json()) as {
          errors?: Partial<Record<FieldPath<ContactInput>, string[]>>;
        };
        for (const [name, messages] of Object.entries(fieldErrors ?? {})) {
          if (messages?.[0]) {
            setError(name as FieldPath<ContactInput>, { message: messages[0] });
          }
        }
      }
      setStatus('error');
    } catch {
      setStatus('error');
    }
  };

  if (status === 'success') {
    return (
      <div
        ref={successRef}
        tabIndex={-1}
        role="status"
        className="rounded-2xl border border-border bg-surface/40 p-8 outline-none md:p-10"
      >
        <CircleCheckIcon className="size-8 text-accent-2" aria-hidden="true" />
        <h2 className="mt-6 font-heading text-3xl font-semibold tracking-tight">
          {copy.success.title}
        </h2>
        <p className="mt-3 text-lg text-pretty text-fg-muted">{copy.success.body}</p>
      </div>
    );
  }

  const errorText = (name: FieldPath<ContactInput>) =>
    errors[name]?.message ? (
      <p id={`${name}-error`} className="text-sm text-destructive">
        {errors[name]?.message}
      </p>
    ) : null;

  const a11y = (name: FieldPath<ContactInput>) => ({
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  });

  const select = (
    name: 'service' | 'budget' | 'timeline',
    options: readonly string[],
    label: (value: string) => string,
  ) => (
    <div className="relative">
      <select id={name} defaultValue="" className={selectClass} {...a11y(name)} {...register(name)}>
        <option value="" disabled>
          {copy.placeholders.select}
        </option>
        {options.map((value) => (
          <option key={value} value={value}>
            {label(value)}
          </option>
        ))}
      </select>
      <ChevronDownIcon
        className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-fg-muted"
        aria-hidden="true"
      />
    </div>
  );

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="relative grid gap-6 rounded-2xl border border-border bg-surface/40 p-6 sm:grid-cols-2 md:p-10"
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="name">{copy.labels.name}</Label>
        <Input
          id="name"
          autoComplete="name"
          className={fieldClass}
          {...a11y('name')}
          {...register('name')}
        />
        {errorText('name')}
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="email">{copy.labels.email}</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          className={fieldClass}
          {...a11y('email')}
          {...register('email')}
        />
        {errorText('email')}
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="company">
          {copy.labels.company} <span className="font-normal text-fg-muted">({copy.optional})</span>
        </Label>
        <Input
          id="company"
          autoComplete="organization"
          className={fieldClass}
          {...a11y('company')}
          {...register('company')}
        />
        {errorText('company')}
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="service">{copy.labels.service}</Label>
        {select('service', SERVICE_OPTIONS, (v) =>
          serviceLabel(v as (typeof SERVICE_OPTIONS)[number]),
        )}
        {errorText('service')}
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="budget">{copy.labels.budget}</Label>
        {select(
          'budget',
          BUDGET_OPTIONS,
          (v) => copy.budgetLabels[v as (typeof BUDGET_OPTIONS)[number]],
        )}
        {errorText('budget')}
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="timeline">{copy.labels.timeline}</Label>
        {select(
          'timeline',
          TIMELINE_OPTIONS,
          (v) => copy.timelineLabels[v as (typeof TIMELINE_OPTIONS)[number]],
        )}
        {errorText('timeline')}
      </div>
      <div className="flex flex-col gap-2 sm:col-span-2">
        <Label htmlFor="message">{copy.labels.message}</Label>
        <Textarea
          id="message"
          rows={6}
          placeholder={copy.placeholders.message}
          className="min-h-36 px-3.5 py-3"
          {...a11y('message')}
          {...register('message')}
        />
        {errorText('message')}
      </div>
      {/* Honeypot (§8): off-screen and skipped by keyboard and assistive tech. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="website">{copy.labels.website}</label>
        <input id="website" type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
      </div>
      <div className="flex flex-col gap-4 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p role="alert" className={cn('text-sm text-destructive', status === 'idle' && 'sr-only')}>
          {status === 'rate-limited' && copy.errors.rateLimited}
          {status === 'error' && copy.errors.generic}
        </p>
        <Button type="submit" size="cta" disabled={isSubmitting} className="sm:ml-auto">
          {isSubmitting ? (
            <>
              <LoaderIcon className="animate-spin" aria-hidden="true" />
              {copy.submitting}
            </>
          ) : (
            <>
              {copy.submit}
              <ArrowRightIcon aria-hidden="true" />
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
