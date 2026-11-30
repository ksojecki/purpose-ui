export function initials(name: string): string {
  const letters = name.split(/\s+/u).flatMap((word) => word.match(/\p{L}/u) ?? []);

  return [letters[0], letters.length > 1 ? letters.at(-1) : undefined]
    .map((letter) => {
      if (!letter) {
        return '';
      }
      const uppercase = letter.toLocaleUpperCase();
      return [...uppercase].length === 1 ? uppercase : letter;
    })
    .join('');
}
