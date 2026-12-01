// Browser-side DOM inspection helpers injected by docs-site-audit.
(() => {
  function isVisible(element) {
    const style = getComputedStyle(element);
    const rect = element.getBoundingClientRect();
    return (
      style.visibility !== 'hidden' &&
      style.display !== 'none' &&
      Number(style.opacity) > 0 &&
      rect.width > 0 &&
      rect.height > 0 &&
      !element.closest('[popover]:not(:popover-open), .sr-only, [aria-hidden="true"]')
    );
  }

  function describeElement(element) {
    const id = element.id ? `#${element.id}` : '';
    const classes = [...element.classList]
      .slice(0, 3)
      .map((name) => `.${name}`)
      .join('');
    const text = (element.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 40);
    return `${element.tagName.toLowerCase()}${id}${classes} "${text}"`;
  }

  function isHorizontallyClipped(element) {
    for (
      let node = element.parentElement;
      node && node !== document.body;
      node = node.parentElement
    ) {
      if (getComputedStyle(node).overflowX !== 'visible') {
        return true;
      }
    }
    return false;
  }

  function readRgba(canvas, color) {
    canvas.clearRect(0, 0, 1, 1);
    canvas.fillStyle = '#000';
    canvas.fillStyle = color;
    canvas.fillRect(0, 0, 1, 1);
    const [r, g, b, alpha] = canvas.getImageData(0, 0, 1, 1).data;
    return { r, g, b, a: alpha / 255 };
  }

  function collectBackgroundLayers(canvas, element) {
    const layers = [];
    for (let node = element; node; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (
        style.backgroundImage !== 'none' &&
        !style.backgroundImage.startsWith('linear-gradient')
      ) {
        return null;
      }
      const color = readRgba(canvas, style.backgroundColor);
      if (color.a > 0) {
        layers.push(color);
        if (color.a === 1) {
          break;
        }
      }
    }
    return layers;
  }

  function hasOwnText(element) {
    return [...element.childNodes].some(
      (node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim() !== '',
    );
  }

  function measureOverflow() {
    const width = document.documentElement.clientWidth;
    const scrollWidth = document.documentElement.scrollWidth;
    if (scrollWidth <= width) {
      return { scrollWidth, width, overflow: [] };
    }
    const overflow = [];
    for (const element of document.body.querySelectorAll('*')) {
      const right = element.getBoundingClientRect().right;
      const parentRight = element.parentElement?.getBoundingClientRect().right ?? 0;
      if (
        right > width + 1 &&
        parentRight <= width + 1 &&
        !isHorizontallyClipped(element) &&
        isVisible(element)
      ) {
        overflow.push(`${describeElement(element)} right=${Math.round(right)}px`);
      }
    }
    return { scrollWidth, width, overflow: overflow.slice(0, 8) };
  }

  function samplePageText() {
    const canvas = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
    const samples = [];
    let unknownBackground = 0;

    for (const element of document.body.querySelectorAll('*')) {
      if (
        !hasOwnText(element) ||
        element.closest('[data-example-preview] [disabled]') ||
        !isVisible(element)
      ) {
        continue;
      }
      const style = getComputedStyle(element);
      const bgLayers = collectBackgroundLayers(canvas, element);
      if (bgLayers === null) {
        unknownBackground += 1;
      }
      samples.push({
        tag: element.tagName.toLowerCase(),
        description: describeElement(element),
        fontSize: Number.parseFloat(style.fontSize),
        fontWeight: Number(style.fontWeight),
        colorText: style.color,
        fg: readRgba(canvas, style.color),
        bgLayers,
      });
    }
    return { samples, unknownBackground };
  }

  globalThis.purposeUiAudit = { measureOverflow, samplePageText };
})();
