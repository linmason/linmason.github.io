Read DESIGN.md before changing anything visible or interactive. Read README.md for where things are and how to add a page.

- Restraint first. If a change adds a line, box, color, icon or movement, ask before making it.
- Color appears only in the section dots.
- Don't remove the code listed under "Safari fixes to keep" in DESIGN.md.
- After layout or motion changes, run the checks in section 14 at every listed size: `node tests/check.js`.
- Never present stand-in content as real. Ask Mason for facts about his work.

Adding or editing a page:

- Change files in `content/` only. If a page seems to need new layout or styles, ask first.
- Use Mason's words. Fix typos, but don't add claims, numbers, dates or technologies he didn't give. If a field is missing, ask.
- Make `tile.jpg` and `wide.jpg` from the pictures you're given, at the sizes in README.md, in black and white. Strip all metadata. Look at each crop before using it, and set `focus` if the subject is off center on the tile.
- Write alt text from what the picture shows.
- Build the site, run `node tests/check.js`, and look at the new tile and article at desktop and phone size.

The repository is public, history included. Don't commit drafts, private links, email addresses or client details that Mason hasn't cleared.
