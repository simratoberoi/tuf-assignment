function CalendarHeader({ monthName, year, onPrevious, onNext }) {
  return (
    <header className="calendar-header">
      <h1 className="calendar-title">Calendar</h1>
      <div className="month-switcher" aria-label="Change month">
        <button
          type="button"
          className="month-arrow"
          onClick={onPrevious}
          aria-label="Previous month"
        >
          &larr;
        </button>
        <p className="month-switcher-label">
          {monthName} {year}
        </p>
        <button
          type="button"
          className="month-arrow"
          onClick={onNext}
          aria-label="Next month"
        >
          &rarr;
        </button>
      </div>
    </header>
  );
}

export default CalendarHeader;
