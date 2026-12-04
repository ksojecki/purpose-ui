import { isOneOf, type Issues } from './configChecks';
import {
  HEADING_COLORS,
  NAVBAR_COLORS,
  NAVBAR_STYLES,
  THEME_STYLES,
  type HeadingColor,
  type NavbarColor,
  type NavbarStyle,
  type ThemeStyle,
} from './roles';

function parseNavbar(value: unknown, issues: Issues): NavbarStyle | undefined {
  if (value === undefined || isOneOf(NAVBAR_STYLES, value)) {
    return value;
  }
  issues.push({ path: 'navbar', message: 'Expected "plain", "light" or "strong".' });
  return undefined;
}

function parseNavbarColor(value: unknown, issues: Issues): NavbarColor | undefined {
  if (value === undefined || isOneOf(NAVBAR_COLORS, value)) {
    return value;
  }
  issues.push({ path: 'navbarColor', message: 'Expected "neutral", "primary" or "secondary".' });
  return undefined;
}

function parseHeadingColor(value: unknown, issues: Issues): HeadingColor | undefined {
  if (value === undefined || isOneOf(HEADING_COLORS, value)) {
    return value;
  }
  issues.push({ path: 'headingColor', message: 'Expected "neutral", "primary" or "secondary".' });
  return undefined;
}

function parseStyle(value: unknown, issues: Issues): ThemeStyle | undefined {
  if (value === undefined || isOneOf(THEME_STYLES, value)) {
    return value;
  }
  issues.push({ path: 'style', message: 'Expected "default" or "tactile".' });
  return undefined;
}

/** The style, navbar and heading fields of a config, with only the ones it sets. */
export function parseLayout(input: Record<string, unknown>, issues: Issues) {
  const style = parseStyle(input.style, issues);
  const navbar = parseNavbar(input.navbar, issues);
  const navbarColor = parseNavbarColor(input.navbarColor, issues);
  const headingColor = parseHeadingColor(input.headingColor, issues);
  return {
    ...(style ? { style } : {}),
    ...(navbar ? { navbar } : {}),
    ...(navbarColor ? { navbarColor } : {}),
    ...(headingColor ? { headingColor } : {}),
  };
}
