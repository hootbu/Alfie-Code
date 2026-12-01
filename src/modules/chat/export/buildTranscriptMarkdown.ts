import type { ChatMessage, DiffLine, LLMProvider } from '@/shared/types';
import { getToolConfig } from '@/modules/chat/tools';
import { i18n } from '@/modules/i18n';
import { parseToolPayload, summarizeDiff } from '@/modules/chat/utils/messageTransforms';

type BuildTranscriptMarkdownInput = {
  messages: ChatMessage[];
  sessionTitle: string;
  provider: LLMProvider | string;
  exportedAt: Date;
  createDiff: (oldStr: string, newStr: string) => DiffLine[];
};

const PROVIDER_LABELS: Record<string, string> = {
  claude: 'Claude',
  codex: 'Codex',
  cursor: 'Cursor',
  opencode: 'OpenCode',
};

/** Fenced blocks need a longer fence than anything they contain. */
function fence(content: string): string {
  const longestRun = [...content.matchAll(/`{3,}/g)].reduce(
    (longest, match) => Math.max(longest, match[0].length),
    2,
  );
  return '`'.repeat(longestRun + 1);
}

function codeBlock(content: string, language = ''): string {
  const marker = fence(content);
  return `${marker}${language}\n${content}\n${marker}`;
}

function readString(value: unknown): string {
  if (typeof value === 'string') return value;
  if (value === undefined || value === null) return '';
  return JSON.stringify(value, null, 2);
}

/**
 * Renders one tool call the way the transcript summarizes it: what ran, on
 * what, and what came back.
 *
 * The previous exporter branched on `msg.type` alone, and a tool call is typed
 * `assistant` with empty content — so every one of them, which on an agent
 * transcript is most of the file, exported as a blank section.
 */
function renderToolCall(
  message: ChatMessage,
  createDiff: (oldStr: string, newStr: string) => DiffLine[],
): string {
  const toolName = message.toolName || 'Tool';
  const input = parseToolPayload(message.toolInput);
  const config = getToolConfig(toolName).input;
  const lines: string[] = [];

  const contentProps = config.getContentProps?.(input ?? {}) as Record<string, unknown> | undefined;
  const filePath = typeof contentProps?.filePath === 'string' ? contentProps.filePath : undefined;

  lines.push(`**\`${toolName}\`**${filePath ? ` — \`${filePath}\`` : ''}`);

  if (
    config.contentType === 'diff'
    && typeof contentProps?.oldContent === 'string'
    && typeof contentProps?.newContent === 'string'
  ) {
    const diffLines = createDiff(contentProps.oldContent, contentProps.newContent);
    const stats = summarizeDiff(diffLines);
    lines.push('', `\`+${stats.added} -${stats.removed}\``);
    lines.push('', codeBlock(
      diffLines.map((line) => `${line.type === 'added' ? '+' : '-'}${line.content}`).join('\n'),
      'diff',
    ));
  } else {
    const rendered = readString(input);
    if (rendered.trim()) {
      lines.push('', codeBlock(rendered, rendered.trimStart().startsWith('{') ? 'json' : ''));
    }
  }

  const result = readString(message.toolResult?.content);
  if (result.trim()) {
    const resultLabel = message.toolResult?.isError
      ? i18n.t('chat:exportHtml.failed', { defaultValue: 'Failed' })
      : i18n.t('chat:exportHtml.result', { defaultValue: 'Result' });
    lines.push('', `_${resultLabel}:_`, '', codeBlock(result));
  }

  return lines.join('\n');
}

/**
 * Renders a transcript as Markdown that reads well in a plain text editor and
 * on any Markdown host, with tool calls, diffs and thinking blocks intact.
 */
export function buildTranscriptMarkdown(input: BuildTranscriptMarkdownInput): string {
  const providerLabel = PROVIDER_LABELS[String(input.provider)] ?? i18n.t('chat:exportHtml.assistant', { defaultValue: 'Assistant' });
  const sections: string[] = [
    `# ${input.sessionTitle}`,
    '',
    `_${i18n.t('chat:exportHtml.meta', { count: input.messages.length, exportedAt: input.exportedAt.toLocaleString(), defaultValue: '{{count}} messages · exported {{exportedAt}}' })}_`,
    '',
    '---',
  ];

  for (const message of input.messages) {
    sections.push('');

    if (message.isToolUse) {
      sections.push(renderToolCall(message, input.createDiff));
      continue;
    }

    if (message.type === 'user') {
      sections.push(`### ${i18n.t('chat:exportHtml.you', { defaultValue: 'You' })}`);
      sections.push('', readString(message.content));
      if (message.images?.length) {
        sections.push('', `_${i18n.t('chat:exportHtml.imageAttachments', { count: message.images.length, defaultValue: '{{count}} image attachment(s)' })}_`);
      }
      if (message.files?.length) {
        sections.push('', `_${i18n.t('chat:exportHtml.attached', { files: message.files.map((file) => file.name).join(', '), defaultValue: 'Attached: {{files}}' })}_`);
      }
      continue;
    }

    if (message.type === 'error') {
      sections.push(`### ${i18n.t('chat:exportHtml.error', { defaultValue: 'Error' })}`, '', codeBlock(readString(message.content)));
      continue;
    }

    if (message.isThinking) {
      sections.push(`### ${providerLabel} — ${i18n.t('chat:exportHtml.thinking', { defaultValue: 'thinking' })}`, '', readString(message.content));
      continue;
    }

    sections.push(`### ${providerLabel}`);
    if (message.reasoning) {
      sections.push('', `<details><summary>${i18n.t('chat:exportHtml.reasoning', { defaultValue: 'Reasoning' })}</summary>`, '', readString(message.reasoning), '', '</details>');
    }
    sections.push('', readString(message.content));
  }

  return `${sections.join('\n').replace(/\n{4,}/g, '\n\n\n')}\n`;
}
