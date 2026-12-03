import { isOneOf, type Issues } from './configChecks';
import { NAVBAR_COLORS, NAVBAR_STYLES, type NavbarColor, type NavbarStyle } from './roles';

export function parseNavbar(value: unknown, issues: Issues): NavbarStyle | undefined {
  if (value === undefined || isOneOf(NAVBAR_STYLES, value)) {
    return value;
  }
  issues.push({ path: 'navbar', message: 'Expected "strong" or "light".' });
  return undefined;
}

export function parseNavbarColor(value: unknown, issues: Issues): NavbarColor | undefined {
  if (value === undefined || isOneOf(NAVBAR_COLORS, value)) {
    return value;
  }
  issues.push({ path: 'navbarColor', message: 'Expected "neutral", "primary" or "secondary".' });
  return undefined;
}
