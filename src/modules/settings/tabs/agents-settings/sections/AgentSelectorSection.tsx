import { LLMProviderLogo, PillBar, Pill } from '@/shared/ui';
import type { AgentContextByProvider, AgentProvider } from '@/shared/types';
import { cn } from '@/shared/utils';

type AgentSelectorSectionProps = {
  agents: AgentProvider[];
  selectedAgent: AgentProvider;
  onSelectAgent: (agent: AgentProvider) => void;
  agentContextById: AgentContextByProvider;
};

const AGENT_NAMES: Record<AgentProvider, string> = {
  claude: 'Claude',
  cursor: 'Cursor',
  codex: 'Codex',
  opencode: 'OpenCode',
};

/** Rendered by AgentsSettingsTab to pick which agent provider the tab is configuring. */
export default function AgentSelectorSection({
  agents,
  selectedAgent,
  onSelectAgent,
  agentContextById,
}: AgentSelectorSectionProps) {
  return (
    <div className="flex-shrink-0 border-b border-border px-3 py-2 md:px-4 md:py-3 max-md:border-0 max-md:px-4 max-md:pb-1 max-md:pt-2">
      <PillBar className="scrollbar-hide w-full md:w-auto max-md:flex max-md:gap-2 max-md:overflow-x-auto max-md:rounded-none max-md:bg-transparent max-md:p-0">
        {agents.map((agent) => {
          const dotColor =
            agent === 'claude' ? 'bg-blue-500' :
            agent === 'cursor' ? 'bg-purple-500' :
            agent === 'opencode' ? 'bg-zinc-500' : 'bg-foreground/60';

          return (
            <Pill
              key={agent}
              isActive={selectedAgent === agent}
              onClick={() => onSelectAgent(agent)}
              className={cn(
                'min-w-0 flex-1 justify-center md:flex-initial max-md:h-10 max-md:flex-none max-md:rounded-full max-md:px-4 max-md:border max-md:bg-card max-md:text-[15px] max-md:shadow-none max-md:ring-0',
                selectedAgent === agent ? 'max-md:border-foreground max-md:text-foreground' : 'max-md:border-transparent max-md:text-muted-foreground',
              )}
            >
              <LLMProviderLogo provider={agent} className="h-4 w-4 flex-shrink-0" />
              <span className="truncate">{AGENT_NAMES[agent]}</span>
              {agentContextById[agent].authStatus.authenticated && (
                <span className={`h-1.5 w-1.5 flex-shrink-0 rounded-full ${dotColor} max-md:bg-[#d97757]`} />
              )}
            </Pill>
          );
        })}
      </PillBar>
    </div>
  );
}
