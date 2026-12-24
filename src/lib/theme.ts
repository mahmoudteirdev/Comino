/* The three presentation knobs the design tool exposed on the prototype.

   In Claude Design these were editable props with declared defaults; here they
   are fixed per deployment. Mood and density keep the prototype's defaults;
   corners use its tighter 'organic' step. Changing one
   re-themes the whole app through the attribute selectors in shell.css, exactly as the design tool did through inline custom properties. */

export const IMAGE_MOODS = ['washed', 'vivid', 'duotone'] as const;
export const CORNER_STYLES = ['organic', 'crisp', 'pillowy'] as const;
export const DENSITIES = ['relaxed', 'compact'] as const;

export interface Theme {
  /** Photo treatment applied to every `.washed` wrapper. */
  imageMood: (typeof IMAGE_MOODS)[number];
  /** Drives --radius-sm/md/lg. */
  cornerStyle: (typeof CORNER_STYLES)[number];
  /** Drives --wf-cols/--wf-gap on results grids. */
  spaciousness: (typeof DENSITIES)[number];
}

export const THEME: Theme = {
  imageMood: 'vivid',
  cornerStyle: 'organic',
  spaciousness: 'relaxed',
};
