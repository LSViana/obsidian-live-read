# Live Read

An Obsidian plugin that works on top of Live Preview. When it is on, inline
markdown markers (bold, italic, strike, highlight, inline code) stay hidden even
when the cursor is on them, so you edit the rendered text directly.

Desktop only for now.

## Use

- Command: "Live Read: Toggle Live Read". Default hotkey: Ctrl+Shift+L
  (Cmd+Shift+L on macOS). Ctrl+Alt+L was avoided because on some keyboard
  layouts Ctrl+Alt acts as AltGr and types a character. You can change it in
  Settings > Hotkeys.
- Or click "Live Read: on/off" in the status bar (can be hidden in Settings > Live Read).

The on/off state is global and is saved in the plugin settings.
It only has an effect in Live Preview, not in Source mode or Reading view.

## How editing works

- Markers of bold, italic, strike, highlight and inline code stay hidden even
  when the cursor is on them. A marker is only hidden once its closing side is
  typed, so `**` you are still typing stays visible.
- Typing at the end of a styled span stays inside it. Typing at the start goes
  outside it (same as Obsidian and Typora).
- Arrow keys move one visible letter per press. They do not stop twice at a
  hidden marker.
- Backspace and Delete next to a hidden marker delete the nearby letter, not
  the marker. Deleting the last letter of a span also removes its markers.

## Style toggles (Ctrl+B, Ctrl+I, ...)

While Live Read is on, Obsidian's own toggle commands for bold (Ctrl+B),
italic (Ctrl+I), strikethrough, highlight and inline code work like Notion:

- With text selected: Obsidian wraps or unwraps the selection, as usual.
- With no selection: press once and the next letters you type get the style.
  Press again to stop. Nothing is written to the file until you type, and
  moving the cursor first cancels it.
- Inside a styled span: pressing the toggle closes the span at the cursor,
  so the next letters are plain.
- Spaces typed at the end of a styled span go just after its closing marker
  until a letter follows, because markdown does not accept `**word **` as
  bold. The letter then joins the span, spaces included. If you move the
  cursor away first, the spaces stay outside.

Strikethrough, highlight and code have no default hotkey in Obsidian; bind
them in Settings > Hotkeys if you want. When Live Read is off, or outside Live
Preview, the commands behave exactly as Obsidian's defaults.

The plugin does this by wrapping Obsidian's built-in commands
(`editor:toggle-bold` and the others) while it is loaded, because Obsidian
handles Ctrl+B before any plugin hotkey or editor keymap can. This relies on
`app.commands`, which is not public API. Unloading the plugin restores them.

## Links

While Live Read is on, `[text](url)`, `[[note]]` and `[[note|alias]]` show only
their text (the note name, or the alias), even under the cursor. Embeds
(`![[...]]`) and images are left to Obsidian.

- Click link text to put the cursor there and edit it. Ctrl+click (Cmd+click
  on macOS) opens the link.
- Typing at either edge of a link goes outside it, so typing after `[[note]]`
  does not change which note it points to.
- Ctrl+K, or the "Edit link" command, opens a small popup to change the text
  and the target. With a selection and no link under the cursor, the popup
  creates a link: a web address makes `[text](url)`, a note name makes
  `[[note|text]]`. Leaving the target empty removes the link and keeps the text.
- While you type in "Link to", the popup lists matching notes, by name and by
  alias, matched the same way as the quick switcher. Pick one with the arrow
  keys and Enter, or with a click. Picking a note always makes a wikilink;
  picking an alias makes `[[note|alias]]`. Picking fills "Text" only if it is
  empty or still holds a value the popup filled in, so your own words stay.
- With Live Read off, Ctrl+K does what Obsidian normally does. It is wrapped
  the same way as Ctrl+B (`editor:insert-link`).

Not covered yet: math, tables, nested callouts.

## Block markers

While Live Read is on, block markers at the start of a line never show as
raw text, even with the cursor on the line:

- Headings hide their `#` (a heading with no text yet keeps it, so you can
  see you are making one). Change the level with Obsidian's heading commands.
- Bullets, numbers, checkboxes and quotes are drawn the way Obsidian draws
  them away from the cursor: the bullet dot, the number, the checkbox and the
  quote bar. Click a checkbox to tick it.
- The cursor never stops inside or before a marker; typing at the start of a
  line goes after it.
- Backspace at the start of the text removes the marker, so the line becomes
  plain text. Delete at the end of a line joins the next item's text without
  its marker.
- Tab and Shift+Tab indent, and Enter continues lists, as in Obsidian.

Tables and frontmatter are left to Obsidian. Code blocks and callouts have
their own sections below.

## Code blocks

While Live Read is on, the opening (```` ```js ````) and closing fence lines of a
code block are hidden, even with the cursor inside it. ```` ~~~ ```` fences work
the same way.

- A small label at the top of the block shows the language. Click it to
  change the language. (While Live Read is on, this label replaces
  Obsidian's own one, which copies the code when clicked.)
- The arrow keys go straight into and out of the code, never stopping on a
  hidden fence line.
- Typing ```` ``` ```` (or `~~~`) on an empty line makes a block with the cursor
  inside. If a fence above is still open, it closes that block instead.
- Backspace in an empty block removes the whole block. At the start of the
  code it does nothing, instead of joining the code into the hidden fence.
- The code itself is shown and edited as usual. A block still being written
  (no closing fence yet) keeps its fences visible.

## Callouts

While Live Read is on, a callout (`> [!note] Title`) keeps its box, icon and
title even with the cursor inside it, and `> [!type]` and the `> ` at the
start of each line stay hidden. The box uses Obsidian's own callout classes,
so theme colors and custom callout types apply.

- Edit the title and the body in place. Lists, numbers and checkboxes in the
  body are drawn the same as outside a callout.
- Click the icon to pick another type (note, tip, warning, ...).
- For foldable callouts (`[!note]-` or `[!note]+`), click the arrow to switch
  between folded and open. Obsidian folds it when the cursor leaves.
- Make one with Obsidian's "Insert callout" command or by typing
  `> [!note]`. Backspace at the start of an empty callout turns it into
  plain text. Backspace at the start of a body line joins it to the line
  above.
- Callouts with another quote or callout inside are left to Obsidian.
A style that spans more than one line keeps its markers visible.

## Build

```
npm install
npm run build   # type check + bundle to main.js
npm run dev     # rebuild on every change
npm test        # unit tests, then editor tests in a real CodeMirror editor
```

`main.js` is a build output and is not tracked in Git. After checking out an
older commit, run `npm run build` again so Obsidian loads that version.
