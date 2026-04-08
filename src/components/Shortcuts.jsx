function ShortcutLegend() {
  return (
    <div className="shortcut-legend" aria-hidden="true">
      <p>Shortcuts</p>
      <ul>
        <li>
          <kbd>Arrows</kbd> Move Day
        </li>
        <li>
          <kbd>Enter</kbd> Expand
        </li>
        <li>
          <kbd>Esc</kbd> Collapse
        </li>
        <li>
          <kbd>N</kbd> New Note
        </li>
      </ul>
    </div>
  );
}

export default ShortcutLegend;
