[**tinky-link**](../README.md)

---

[tinky-link](../globals.md) / OSC8_PREFIX

# Variable: OSC8_PREFIX

> `const` **OSC8_PREFIX**: "\u001b\]8;;"

The OSC 8 hyperlink opening sequence prefix: `ESC ] 8 ; ;`

This prefix starts a hyperlink with empty params. The href should be
appended after this prefix, followed by BEL, the display text, and
the closing sequence.

## Example

```ts
// Full OSC 8 hyperlink format:
// OSC8_PREFIX + href + BEL + text + OSC8_PREFIX + BEL
console.log(OSC8_PREFIX); // '\x1B]8;;'
```
