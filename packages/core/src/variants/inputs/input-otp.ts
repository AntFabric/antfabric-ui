import type { VariantSpec } from "../../variants";

/**
 * InputOtp: a code typed one character a cell: a sign-in code, a recovery code. A new component (no 1.2): it reads only roles that exist, and
 * each cell is an Input's box (the card fill, the field edge, the selected edge with an inset ring on focus) so a code field looks like the
 * fields around it. The web draws it over `input-otp`'s one hidden input; the phone over one hidden `TextInput`. A slot is named by the
 * `data-slot` it draws.
 *
 * - `input-otp`: the root, the row of groups and separators, as wide as its cells. A disabled code fades (`data-disabled` on it).
 * - `input-otp-group`: cells side by side, with a gap between.
 * - `input-otp-slot`: one cell, 44pt tall and 40 wide, the typed character centred. The cell that takes the next character has the selected edge
 *   (`data-active`), the cells of an invalid code the danger edge (`in-data-invalid:` on the root).
 * - `input-otp-caret`: the bar in the active, empty cell (every cell holds one, hidden until the library says the cell shows its caret: `data-visible`).
 * - `input-otp-separator`: the dash between groups: a short hairline-weight bar, in the faint ink.
 */
export const inputOtpSpec = {
  slots: {
    "input-otp": "flex flex-row box-border items-center gap-3 w-fit mobile:w-auto mobile:self-start font-sans text-foreground data-disabled:opacity-disabled",
    "input-otp-group": "flex flex-row box-border items-center gap-2",
    "input-otp-slot":
      "flex flex-row box-border relative items-center justify-center h-11 w-10 min-w-0 m-0 p-0 font-sans text-size-lead font-semibold text-foreground-strong bg-card " +
      "border border-solid border-input rounded-input shadow-hairline transition-field select-none " +
      "data-active:border-border-selected data-active:inset-ring data-active:inset-ring-border-selected " +
      "in-data-invalid:border-destructive-text in-data-invalid:data-active:inset-ring-destructive-text " +
      "in-data-disabled:bg-muted in-data-disabled:text-foreground-faint " +
      // The phone has no `data-` or `in-` variants: its active cell is told it is focused, a disabled code that it is disabled (`data-af-force`).
      "mobile:focus-visible:border-border-selected mobile:disabled:bg-muted mobile:disabled:text-foreground-faint",
    "input-otp-caret": "block w-px h-5 bg-foreground-strong not-data-visible:hidden",
    "input-otp-separator": "block shrink-0 w-3 h-px bg-border-muted",
  },
} as const satisfies VariantSpec;

/**
 * The phone's one part the web's spec has no slot for: the hidden `TextInput` that holds the code (the web's `input-otp` library draws its own
 * hidden field). It lies over the cells, invisible, so a tap anywhere on them focuses it and the keyboard types into it.
 */
export const inputOtpSheet = {
  slots: {
    input: "absolute inset-0 opacity-0",
  },
} as const satisfies VariantSpec;
