// sticker paintings shipped with the app (art/<id>.webp). Add ids as each ChatGPT sheet is cut.
window.ESC_ART = ['s1-001', 's1-002', 's1-003', 's1-004', 's1-005', 's1-006', 's1-007', 's1-008', 's1-009', 's1-010', 's1-011', 's1-012', 's1-013', 's1-014', 's1-015', 's1-016', 's1-017', 's1-018', 's1-019', 's1-020', 's1-021', 's1-022', 's1-023', 's1-024', 's1-025', 's1-026', 's1-027', 's1-028', 's1-029', 's1-030', 's1-031', 's1-032', 's1-033', 's1-034', 's1-035', 's1-036', 's1-037', 's1-038', 's1-039', 's1-040', 's1-041', 's1-042', 's1-043', 's1-044', 's1-045', 's1-046', 's1-047', 's1-048', 's1-049', 's1-050', 's1-051', 's1-052', 's1-053', 's1-054', 's1-055', 's1-056', 's1-057', 's1-058', 's1-059', 's1-060'];
// art files are 5:4 (1000x800), framed so the whole subject shows in the card window
// Holo cards with a transparent cut-out (art/<id>-cut.png); others wait for theirs
window.ESC_CUT = ['s1-026', 's1-037'];
// location cards whose picture ships with the app (art/pl/<id>.webp, upright 3:4). Staff can also add one from the event editor, which wins over these.
window.ESC_PLACE = [];
// names shown in the app instead of the one in the database. 056 is the red peeling-bark tree, Bursera simaruba (Njanu, 24 Dec)
window.ESC_NAME = { 's1-056': { name: 'Gumbo Limbo', fact: 'Its smooth red bark peels off in thin, papery sheets.' } };
