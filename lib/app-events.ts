export type AppEventName = "appointment:cancelled" | "invalidate";

export type AppointmentCancelledPayload = {
  appointmentId?: string;
};

type AppEventPayloadMap = {
  "appointment:cancelled": AppointmentCancelledPayload;
  invalidate: { keys: string[]; at?: string; meta?: Record<string, unknown> };
};

type Handler<TPayload> = (payload: TPayload) => void;

const listeners = new Map<AppEventName, Set<Handler<any>>>();

export const onAppEvent = <TName extends AppEventName>(
  name: TName,
  handler: Handler<AppEventPayloadMap[TName]>
) => {
  const set = listeners.get(name) ?? new Set();
  set.add(handler as any);
  listeners.set(name, set);
  return () => {
    const current = listeners.get(name);
    if (!current) return;
    current.delete(handler as any);
    if (current.size === 0) listeners.delete(name);
  };
};

export const emitAppEvent = <TName extends AppEventName>(
  name: TName,
  payload: AppEventPayloadMap[TName]
) => {
  const set = listeners.get(name);
  if (!set || set.size === 0) return;
  for (const handler of Array.from(set)) {
    try {
      handler(payload);
    } catch (error) {
      console.warn(`[app-events] handler failed for ${name}`, error);
    }
  }
};
