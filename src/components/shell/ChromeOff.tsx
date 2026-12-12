/* Marker that hides the account chrome (header + mobile tab bar) on the screen
   that renders it. AppShell always renders the chrome; a page drops this at its
   root and the `.app-root:has([data-chrome-off])` rule in shell.css hides the
   header and tab bar in the server HTML — structural visibility, so the public
   entry screens and the console never flash the nav and the root layout stays
   free of the pathname read that would bail every route out of its static shell.

   It renders nothing visible; it exists only for the `:has()` selector to find. */
export function ChromeOff() {
  return <div data-chrome-off hidden />;
}
