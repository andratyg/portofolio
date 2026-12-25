import { inkButton } from '@/components/site/ui';
import { cn } from '@/lib/utils';

/**
 * One look for every control in the café theme: paper labels with an ink edge.
 * Only the main action of a view is mustard and casts a shadow.
 */
export const paperLabel =
  'inline-flex min-h-[44px] select-none items-center justify-center gap-2 rounded-md border-2 border-ink bg-sheet px-4 font-display text-sm font-extrabold leading-tight text-ink transition-[background-color,transform] duration-150 [@media(hover:hover)]:hover:bg-white active:translate-y-px motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-60';

/** A label that is switched on stays mustard, also under the mouse pointer. */
export const labelOn = 'bg-pop [@media(hover:hover)]:hover:bg-pop';

export const mainLabel = cn(inkButton.base, inkButton.pop, 'select-none leading-tight');

/** The walnut board the labels sit on, made like the signposts in the scene. */
export const woodBoard = 'rounded-lg border-2 border-ink bg-wood text-white';

/** A sheet of paper laid over the scene: menus, the inspect card, dialogs. */
export const paperPanel = 'rounded-lg border-2 border-ink bg-sheet text-ink shadow-ink';
