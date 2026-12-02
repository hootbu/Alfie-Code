import { Palette, RotateCcw, Shield, ShieldOff, X } from 'lucide-react';

const MOBILE_ICON_BUTTON =
  'max-md:h-11 max-md:w-11 max-md:justify-center max-md:rounded-full max-md:border-0 max-md:!bg-transparent max-md:px-0 max-md:text-foreground max-md:shadow-none max-md:hover:!bg-transparent max-md:hover:text-foreground max-md:focus:ring-0 max-md:focus:ring-offset-0 max-md:active:!bg-foreground/10';

type ShellHeaderProps = {
  isConnected: boolean;
  isInitialized: boolean;
  isRestarting: boolean;
  hasSession: boolean;
  sessionDisplayNameShort: string | null;
  onDisconnect: () => void;
  onRestart: () => void;
  statusNewSessionText: string;
  statusInitializingText: string;
  statusRestartingText: string;
  showThemeRestartHint: boolean;
  themeRestartHintText: string;
  disconnectLabel: string;
  disconnectTitle: string;
  restartLabel: string;
  restartTitle: string;
  disableRestart: boolean;
  showBypassToggle: boolean;
  bypassEnabled: boolean;
  onToggleBypass: () => void;
  bypassLabel: string;
  bypassTitle: string;
};

/** Rendered by Shell above the terminal to show connection status, the restart/disconnect actions and the theme restart hint. */
export default function ShellHeader({
  isConnected,
  isInitialized,
  isRestarting,
  hasSession,
  sessionDisplayNameShort,
  onDisconnect,
  onRestart,
  statusNewSessionText,
  statusInitializingText,
  statusRestartingText,
  showThemeRestartHint,
  themeRestartHintText,
  disconnectLabel,
  disconnectTitle,
  restartLabel,
  restartTitle,
  disableRestart,
  showBypassToggle,
  bypassEnabled,
  onToggleBypass,
  bypassLabel,
  bypassTitle,
}: ShellHeaderProps) {
  return (
    <div className="flex-shrink-0 border-b border-border bg-card px-4 py-2 max-md:border-foreground/[0.08] max-md:bg-background max-md:py-1 max-md:pr-2 land:contents">
      <div className="flex items-center justify-between max-md:min-h-12 max-md:gap-2 land:contents">
        <div className="flex items-center space-x-2 max-md:min-w-0 max-md:flex-1 max-md:text-[13px] land:col-start-1 land:row-start-2 land:pl-4 land:pr-1.5 land:[&>span]:hidden">
          <div className={`h-2 w-2 flex-shrink-0 rounded-full ${isConnected ? 'bg-green-500 max-md:bg-[#d97757]' : 'bg-red-500 max-md:bg-muted-foreground/40'}`} />

          {hasSession && sessionDisplayNameShort && (
            <span className="text-xs text-blue-600 dark:text-blue-300 max-md:truncate max-md:text-[13px] max-md:text-foreground max-md:dark:text-foreground">({sessionDisplayNameShort}...)</span>
          )}

          {!hasSession && <span className="text-xs text-muted-foreground max-md:truncate max-md:text-[13px]">{statusNewSessionText}</span>}

          {!isInitialized && <span className="text-xs text-yellow-700 dark:text-yellow-400 max-md:truncate max-md:text-[13px] max-md:text-muted-foreground max-md:dark:text-muted-foreground">{statusInitializingText}</span>}

          {isRestarting && <span className="text-xs text-blue-600 dark:text-blue-400 max-md:truncate max-md:text-[13px] max-md:text-muted-foreground max-md:dark:text-muted-foreground">{statusRestartingText}</span>}
        </div>

        <div className="flex items-center gap-2 max-md:flex-shrink-0 max-md:gap-0.5 land:col-start-3 land:row-start-2 land:pr-2">
          {showBypassToggle && (
            <button
              type="button"
              onClick={onToggleBypass}
              aria-pressed={bypassEnabled}
              className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-3 text-xs font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-card ${MOBILE_ICON_BUTTON} ${
                bypassEnabled
                  ? 'border-orange-700 bg-orange-700 text-white hover:bg-orange-800 focus:ring-orange-400/70 dark:border-orange-500/70 dark:bg-orange-600/80 dark:hover:bg-orange-700 max-md:!text-[#d97757]'
                  : 'border-input bg-background text-foreground shadow-sm hover:border-orange-700 hover:bg-orange-700 hover:text-white focus:ring-orange-400/70 dark:hover:border-orange-400/70 dark:hover:bg-orange-600/60'
              }`}
              title={bypassTitle}
              aria-label={bypassLabel}
            >
              {bypassEnabled ? (
                <ShieldOff className="h-3.5 w-3.5 max-md:h-5 max-md:w-5" aria-hidden="true" />
              ) : (
                <Shield className="h-3.5 w-3.5 max-md:h-5 max-md:w-5" aria-hidden="true" />
              )}
              <span className="max-md:hidden">{bypassLabel}</span>
            </button>
          )}

          {isConnected && (
            <button
              type="button"
              onClick={onDisconnect}
              className={`inline-flex h-8 items-center gap-1.5 rounded-md bg-red-600 px-3 text-xs font-medium text-white transition-colors hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-400/70 focus:ring-offset-2 focus:ring-offset-card ${MOBILE_ICON_BUTTON}`}
              title={disconnectTitle}
              aria-label={disconnectLabel}
            >
              <X className="h-3.5 w-3.5 max-md:h-5 max-md:w-5" aria-hidden="true" />
              <span className="max-md:hidden">{disconnectLabel}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onRestart}
            disabled={disableRestart}
            className={`inline-flex h-8 items-center gap-1.5 rounded-md border border-input bg-background px-3 text-xs font-medium text-foreground shadow-sm transition-colors hover:border-blue-400/70 hover:bg-blue-600 hover:text-white focus:outline-none focus:ring-2 focus:ring-blue-400/70 focus:ring-offset-2 focus:ring-offset-card disabled:cursor-not-allowed disabled:border-transparent disabled:bg-transparent disabled:text-muted-foreground disabled:opacity-60 disabled:shadow-none ${MOBILE_ICON_BUTTON}`}
            title={restartTitle}
            aria-label={restartLabel}
          >
            <RotateCcw className={`h-3.5 w-3.5 max-md:h-5 max-md:w-5 ${isRestarting ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span className="max-md:hidden">{restartLabel}</span>
          </button>
        </div>
      </div>

      {/* A running Claude CLI keeps the theme it was launched in; Restart applies the new one. */}
      {showThemeRestartHint && (
        <p role="status" className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground max-md:mb-1.5 max-md:mt-0 max-md:text-[13px] land:col-span-3 land:row-start-3 land:px-4">
          <Palette className="h-3.5 w-3.5 flex-shrink-0" aria-hidden="true" />
          <span>{themeRestartHintText}</span>
        </p>
      )}
    </div>
  );
}
