import { initials } from './initials';

describe('initials', () => {
  it.each([
    ['Kamil Sojecki', 'KS'],
    ['Kamil', 'K'],
    ['Anna Maria Nowak', 'AN'],
    ['  kamil\tsojecki  ', 'KS'],
    ['李 小龍', '李小'],
    ['𐐨 𐐩', '𐐀𐐁'],
    ['ßara Głowacka', 'ßG'],
    ['... 42 !Anna 3Nowak ?', 'AN'],
    ['', ''],
    ['  ', ''],
    ['...?!', ''],
  ])('derives initials from %j', (name, expected) => {
    expect(initials(name)).toBe(expected);
  });
});
