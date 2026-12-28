/**
 * Build your own agent.
 *
 * The three things a user provides map straight onto how the system works:
 * the name becomes its id in the AI plan, the prompt is pasted into the
 * planner, and the stats become the schema its data is validated against.
 */
import { useState } from 'react';
import { agentApi, type AgentFieldPayload } from '@/api';
import { errorMessage } from '@/api/http';
import { useAgents } from '@/context/AgentsContext';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/States';
import { AGENT_ICONS, PlusIcon, TrashIcon, agentIcon } from '@/components/ui/Icons';
import type { CustomAgent, CustomFieldType } from '@/types';

const MAX_FIELDS = 10;
const MAX_OPTIONS = 20;

interface DraftOption {
  original?: string;
  value: string;
}

interface DraftField {
  key?: string;
  label: string;
  type: CustomFieldType;
  unit: string;
  options: DraftOption[];
  optionInput: string;
}

const BLANK_FIELD: DraftField = {
  label: '',
  type: 'number',
  unit: '',
  options: [],
  optionInput: ''
};

function parseOptionDrafts(raw: string, existing: DraftOption[]): DraftOption[] {
  const parts = raw
    .split(',')
    .map((part) => part.trim().slice(0, 40))
    .filter(Boolean);
  if (!parts.length) return existing;
  const seen = new Set(existing.map((item) => item.value.trim().toLowerCase()));
  const next = [...existing];
  for (const part of parts) {
    const folded = part.toLowerCase();
    if (seen.has(folded) || next.length >= MAX_OPTIONS) continue;
    seen.add(folded);
    next.push({ value: part });
  }
  return next;
}

export function CustomAgentsCard() {
  const { agents, max, refresh } = useAgents();
  const [editing, setEditing] = useState<CustomAgent | null>(null);
  const [creating, setCreating] = useState(false);
  const [confirming, setConfirming] = useState<CustomAgent | null>(null);
  const [error, setError] = useState<string | null>(null);

  const atLimit = agents.length >= max;

  const remove = async (agent: CustomAgent) => {
    setError(null);
    try {
      await agentApi.remove(agent._id);
      setConfirming(null);
      await refresh();
    } catch (err) {
      setError(errorMessage(err, 'Could not delete that agent.'));
    }
  };

  const togglePaused = async (agent: CustomAgent) => {
    setError(null);
    try {
      await agentApi.update(agent._id, { active: !agent.active });
      await refresh();
    } catch (err) {
      setError(errorMessage(err, 'Could not update that agent.'));
    }
  };

  return (
    <Card
      title="Your agents"
      description={
        max === 0
          ? 'Custom agents are switched off on this server.'
          : `Track anything you like. ${agents.length} of ${max} used.`
      }
      action={
        max > 0 && (
          <button
            type="button"
            className="btn-ghost"
            onClick={() => setCreating(true)}
            disabled={atLimit}
            title={atLimit ? 'Delete an agent to make room for another' : undefined}
          >
            <PlusIcon className="h-4 w-4" />
            New agent
          </button>
        )
      }
    >
      {error && (
        <p className="mb-3 rounded-xl border border-expense/25 bg-expense/5 px-3 py-2 text-sm text-ink">
          {error}
        </p>
      )}

      {agents.length === 0 ? (
        <p className="text-sm text-muted">
          {max === 0
            ? 'Ask whoever runs this server to raise MAX_CUSTOM_AGENTS.'
            : 'Nothing yet. An agent could track workouts, reading, mood or anything else you would otherwise keep in a notes app.'}
        </p>
      ) : (
        <ul className="space-y-2">
          {agents.map((agent) => {
            const Icon = agentIcon(agent.icon);
            return (
              <li
                key={agent._id}
                className="flex items-center gap-3 rounded-xl border border-line px-3 py-2.5"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-700">
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink">
                    {agent.name}
                    {!agent.active && <span className="ml-2 text-xs text-muted">Paused</span>}
                  </p>
                  <p className="truncate text-xs text-muted">
                    {agent.fields.map((f) => f.label).join(' · ')}
                  </p>
                </div>
                <button
                  type="button"
                  className="shrink-0 text-xs font-medium text-muted transition hover:text-ink"
                  onClick={() => void togglePaused(agent)}
                >
                  {agent.active ? 'Pause' : 'Resume'}
                </button>
                <button
                  type="button"
                  className="shrink-0 text-xs font-medium text-muted transition hover:text-ink"
                  onClick={() => setEditing(agent)}
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setConfirming(agent)}
                  aria-label={`Delete ${agent.name}`}
                  className="shrink-0 rounded-lg p-1.5 text-muted transition hover:bg-canvas hover:text-expense"
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <p className="mt-3 text-xs text-muted">
        Agents you build work in chat straight away. Paused ones keep their data but stop listening.
      </p>

      <AgentModal
        key={editing?._id ?? 'new'}
        agent={editing}
        open={creating || editing !== null}
        onClose={() => {
          setCreating(false);
          setEditing(null);
        }}
        onSaved={async () => {
          setCreating(false);
          setEditing(null);
          await refresh();
        }}
      />

      <Modal
        open={confirming !== null}
        title={`Delete ${confirming?.name ?? 'agent'}?`}
        onClose={() => setConfirming(null)}
      >
        <div className="space-y-4 px-5 py-4">
          <p className="text-sm text-ink">
            {confirming?.entryCount
              ? `This also deletes ${confirming.entryCount} logged ${
                  confirming.entryCount === 1 ? 'entry' : 'entries'
                }. It cannot be undone.`
              : 'This agent has nothing logged yet, so nothing else is lost.'}
          </p>
          {!!confirming?.entryCount && (
            <p className="text-xs text-muted">
              To stop it listening without losing the history, use Pause instead.
            </p>
          )}
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-ghost" onClick={() => setConfirming(null)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn bg-expense text-white hover:opacity-90"
              onClick={() => void remove(confirming!)}
            >
              Delete
            </button>
          </div>
        </div>
      </Modal>
    </Card>
  );
}

export function AgentModal({
  agent,
  open,
  onClose,
  onSaved
}: {
  agent: CustomAgent | null;
  open: boolean;
  onClose: () => void;
  onSaved: (saved: CustomAgent) => void;
}) {
  const [name, setName] = useState(agent?.name ?? '');
  const [description, setDescription] = useState(agent?.description ?? '');
  const [prompt, setPrompt] = useState(agent?.prompt ?? '');
  const [icon, setIcon] = useState(agent?.icon ?? 'spark');
  const [fields, setFields] = useState<DraftField[]>(
    agent?.fields.map((f) => ({
      key: f.key,
      label: f.label,
      type: f.type,
      unit: f.unit,
      options: (f.options ?? []).map((value) => ({ original: value, value })),
      optionInput: ''
    })) ?? [{ ...BLANK_FIELD }]
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setField = (index: number, patch: Partial<DraftField>) =>
    setFields((list) => list.map((f, i) => (i === index ? { ...f, ...patch } : f)));

  const commitOptions = (index: number) => {
    setFields((list) =>
      list.map((f, i) =>
        i === index
          ? { ...f, options: parseOptionDrafts(f.optionInput, f.options), optionInput: '' }
          : f
      )
    );
  };

  const updateOption = (fieldIndex: number, optIndex: number, value: string) => {
    setFields((list) =>
      list.map((f, i) =>
        i === fieldIndex
          ? {
              ...f,
              options: f.options.map((opt, oi) => (oi === optIndex ? { ...opt, value } : opt))
            }
          : f
      )
    );
  };

  const removeOption = (fieldIndex: number, optIndex: number) => {
    setFields((list) =>
      list.map((f, i) =>
        i === fieldIndex ? { ...f, options: f.options.filter((_, oi) => oi !== optIndex) } : f
      )
    );
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const usable = fields
      .filter((f) => f.label.trim() !== '')
      .map((f) => ({
        ...f,
        options:
          f.type === 'select'
            ? parseOptionDrafts(f.optionInput, f.options).filter((o) => o.value.trim() !== '')
            : []
      }));

    if (usable.length === 0) {
      setError('Add at least one field for this agent to track.');
      return;
    }

    const emptyDropdown = usable.find((f) => f.type === 'select' && f.options.length === 0);
    if (emptyDropdown) {
      setError(`Add at least one dropdown option for "${emptyDropdown.label.trim()}".`);
      return;
    }

    setBusy(true);
    setError(null);
    try {
      const payloadFields: AgentFieldPayload[] = usable.map((f) => {
        const optionRenames: Record<string, string> = {};
        const deduped: string[] = [];
        const seen = new Set<string>();
        for (const opt of f.options) {
          const clean = opt.value.trim();
          if (!clean) continue;
          if (opt.original && opt.original.toLowerCase() !== clean.toLowerCase()) {
            optionRenames[opt.original] = clean;
          }
          const folded = clean.toLowerCase();
          if (!seen.has(folded)) {
            seen.add(folded);
            deduped.push(clean);
          }
        }
        return {
          ...(f.key ? { key: f.key } : {}),
          label: f.label.trim(),
          type: f.type,
          unit: f.type === 'number' ? f.unit.trim() : '',
          ...(f.type === 'select' ? { options: deduped } : {}),
          ...(f.type === 'select' && Object.keys(optionRenames).length ? { optionRenames } : {})
        };
      });

      const body = {
        name: name.trim(),
        description: description.trim(),
        prompt: prompt.trim(),
        icon,
        fields: payloadFields
      };

      const saved = agent
        ? await agentApi.update(agent._id, body)
        : await agentApi.create(body);

      onSaved(saved);
    } catch (err) {
      setError(errorMessage(err, 'Could not save this agent.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} title={agent ? `Edit ${agent.name}` : 'New agent'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label" htmlFor="agent-name">
            Name
          </label>
          <input
            id="agent-name"
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Orders"
            minLength={2}
            maxLength={40}
            required
            autoFocus
          />
        </div>

        <div>
          <label className="label" htmlFor="agent-description">
            Short description <span className="normal-case text-muted/70">(optional)</span>
          </label>
          <input
            id="agent-description"
            className="input"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Customer orders, delivery dates and payment status"
            maxLength={160}
          />
        </div>

        <div>
          <span className="label">Icon</span>
          <div className="flex flex-wrap gap-2">
            {Object.entries(AGENT_ICONS).map(([key, Icon]) => (
              <button
                key={key}
                type="button"
                onClick={() => setIcon(key)}
                aria-label={`Use the ${key} icon`}
                aria-pressed={icon === key}
                className={`flex h-10 w-10 items-center justify-center rounded-xl border transition ${
                  icon === key
                    ? 'border-brand-500 bg-brand-50 text-brand-700'
                    : 'border-line text-muted hover:text-ink'
                }`}
              >
                <Icon className="h-[18px] w-[18px]" />
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="label">What it tracks</span>
          <div className="space-y-2.5">
            {fields.map((field, index) => (
              <div key={field.key ?? index} className="rounded-xl border border-line/80 bg-canvas/40 p-2.5">
                <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
                  <input
                    className="input min-w-0 flex-1"
                    value={field.label}
                    onChange={(e) => setField(index, { label: e.target.value })}
                    placeholder="Order Status"
                    maxLength={40}
                    aria-label={`Field ${index + 1} name`}
                  />
                  <select
                    className="input w-32 shrink-0"
                    value={field.type}
                    onChange={(e) =>
                      setField(index, { type: e.target.value as CustomFieldType })
                    }
                    aria-label={`Field ${index + 1} type`}
                  >
                    <option value="number">Number</option>
                    <option value="text">Text</option>
                    <option value="date">Date</option>
                    <option value="select">Dropdown</option>
                  </select>
                  {field.type === 'number' && (
                    <input
                      className="input w-20 shrink-0"
                      value={field.unit}
                      onChange={(e) => setField(index, { unit: e.target.value })}
                      placeholder="unit"
                      maxLength={12}
                      aria-label={`Field ${index + 1} unit`}
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => setFields((list) => list.filter((_, i) => i !== index))}
                    disabled={fields.length === 1}
                    aria-label={`Remove field ${index + 1}`}
                    className="shrink-0 rounded-lg p-2 text-muted transition hover:bg-canvas hover:text-expense disabled:opacity-40"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>

                {field.type === 'select' && (
                  <div className="mt-2.5 space-y-2 border-t border-line/70 pt-2.5">
                    {field.options.length > 0 && (
                      <div className="space-y-1.5">
                        {field.options.map((opt, optIdx) => (
                          <div key={opt.original ?? optIdx} className="flex items-center gap-1.5">
                            <input
                              className="input py-1.5 text-xs"
                              value={opt.value}
                              onChange={(e) => updateOption(index, optIdx, e.target.value)}
                              maxLength={40}
                              aria-label={`${field.label || `Field ${index + 1}`} option ${optIdx + 1}`}
                            />
                            <button
                              type="button"
                              onClick={() => removeOption(index, optIdx)}
                              aria-label={`Remove option ${opt.value || optIdx + 1}`}
                              className="shrink-0 rounded-lg p-1.5 text-muted transition hover:bg-surface hover:text-expense"
                            >
                              <TrashIcon className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                    {field.options.length < MAX_OPTIONS && (
                      <div className="flex gap-1.5">
                        <input
                          className="input min-w-0 flex-1 py-1.5 text-xs"
                          value={field.optionInput}
                          onChange={(e) => setField(index, { optionInput: e.target.value })}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              commitOptions(index);
                            }
                          }}
                          placeholder="Add options separated by commas (e.g. Delivered, To be delivered)"
                          aria-label={`Add dropdown options for ${field.label || `field ${index + 1}`}`}
                        />
                        <button
                          type="button"
                          className="btn-ghost shrink-0 px-3 py-1.5 text-xs"
                          onClick={() => commitOptions(index)}
                        >
                          Add
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          {fields.length < MAX_FIELDS && (
            <button
              type="button"
              className="mt-2 text-xs font-medium text-brand-700"
              onClick={() => setFields((list) => [...list, { ...BLANK_FIELD }])}
            >
              + Add another field
            </button>
          )}

          <p className="mt-1.5 text-xs text-muted">
            Up to {MAX_FIELDS} fields (numbers, text, dates or dropdowns).
            {agent
              ? ' Existing entries matching updated dropdown options or dates are converted automatically.'
              : ' These become the columns on the tracker page and the only values the assistant may fill in.'}
          </p>
        </div>

        <div>
          <label className="label" htmlFor="agent-prompt">
            Instructions for the assistant{' '}
            <span className="normal-case text-muted/70">(optional)</span>
          </label>
          <textarea
            id="agent-prompt"
            className="input min-h-[80px] resize-y"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Log anything about running, gym or cycling. If I say a time like 30 mins, that is duration."
            maxLength={1000}
          />
          <p className="mt-1.5 text-xs text-muted">
            Written in your words. This is added to the assistant's instructions, so it is how you
            teach it to recognise your messages.
          </p>
        </div>

        {error && (
          <p className="rounded-xl border border-expense/25 bg-expense/5 px-3 py-2 text-sm text-ink">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2">
          <button type="button" className="btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn-primary" disabled={busy}>
            {busy ? <Spinner /> : agent ? 'Save changes' : 'Create agent'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
