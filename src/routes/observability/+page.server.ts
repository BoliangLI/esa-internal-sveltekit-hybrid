import { isSpanContextValid, type Span } from '@opentelemetry/api';
import type { PageServerLoad } from './$types';

export const prerender = false;

function readSpan(span: Span) {
  const context = span.spanContext();
  return {
    recording: span.isRecording(),
    context: isSpanContextValid(context) ? { traceId: context.traceId, spanId: context.spanId } : null,
  };
}

export const load: PageServerLoad = ({ tracing, setHeaders }) => {
  setHeaders({ 'Cache-Control': 'private, no-store' });
  return { enabled: tracing.enabled, root: readSpan(tracing.root), current: readSpan(tracing.current) };
};
