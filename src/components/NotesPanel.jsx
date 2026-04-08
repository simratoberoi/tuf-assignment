function NotesPanel({
  selectionLabel,
  selectedStart,
  selectedEntries,
  monthName,
  noteCardTheme,
  onClearSelection,
  onDeleteNote,
  noteInput,
  onNoteInputChange,
  onAddNote,
  disableAddNote,
  noteInputRef,
}) {
  return (
    <aside className="notes-panel" aria-live="polite">
      <h4>Notes & Events</h4>
      <p className="selection-label">{selectionLabel}</p>

      {selectedStart !== null && (
        <button
          type="button"
          className="clear-selection-button"
          onClick={onClearSelection}
        >
          Clear Selection
        </button>
      )}

      {selectedStart === null && (
        <p className="notes-empty">
          Select one date for a single-day view, or click a second date to
          create a range.
        </p>
      )}

      {selectedStart !== null && selectedEntries.length === 0 && (
        <p className="notes-empty">No saved notes in this selection.</p>
      )}

      {selectedEntries.length > 0 && (
        <ul className="notes-list">
          {selectedEntries.map((entry, index) => (
            <li
              key={`${entry.dateKey}-${entry.noteIndex}-${index}`}
              className="notes-item"
              style={{
                background: noteCardTheme.background,
                color: "#ffffff",
                borderColor: noteCardTheme.border,
              }}
            >
              <div className="notes-item-top">
                <span style={{ color: "#ffffff" }}>{entry.text}</span>
                <button
                  type="button"
                  className="note-delete-button"
                  onClick={() => onDeleteNote(entry.dateKey, entry.noteIndex)}
                  aria-label="Delete note"
                  style={{ color: "#ffffff" }}
                >
                  x
                </button>
              </div>
              <small style={{ color: "rgba(255, 255, 255, 0.82)" }}>
                {monthName} {entry.day}
                {" - your note"}
              </small>
            </li>
          ))}
        </ul>
      )}

      <div className="note-input-section">
        <label htmlFor="custom-note-input">Add your note</label>
        <textarea
          ref={noteInputRef}
          id="custom-note-input"
          value={noteInput}
          onChange={onNoteInputChange}
          placeholder="Write a descriptive note for the selected date or range"
          rows={3}
        />
        <button
          type="button"
          className="add-note-button"
          onClick={onAddNote}
          disabled={disableAddNote}
        >
          Save Note
        </button>
      </div>
    </aside>
  );
}

export default NotesPanel;
