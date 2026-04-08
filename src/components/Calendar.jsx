import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import "./Calendar.css";
import MoodDot from "./mood";
import CalendarHeader from "./CalendarHeader";
import NotesPanel from "./NotesPanel";
import ShortcutLegend from "./Shortcuts";
import {
  DEFAULT_NOTE_CARD_THEME,
  HOLIDAYS_BY_MONTH_DAY,
  MONTHS,
  NOTES_STORAGE_KEY,
  WEEKDAYS,
} from "./calendarConstants";
import {
  getDateKey,
  getDayNoteIntensity,
  getMoodLevelFromIntensity,
  getMonthCells,
  pickAccessibleTextColor,
} from "./calendarUtils";

function Calendar() {
  const [viewDate, setViewDate] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedStart, setSelectedStart] = useState(null);
  const [selectedEnd, setSelectedEnd] = useState(null);
  const [expandedDate, setExpandedDate] = useState(null);
  const [focusedDay, setFocusedDay] = useState(1);
  const [navDirection, setNavDirection] = useState(1);
  const [noteInput, setNoteInput] = useState("");
  const [noteCardTheme, setNoteCardTheme] = useState(DEFAULT_NOTE_CARD_THEME);
  const [userNotes, setUserNotes] = useState(() => {
    try {
      const raw = localStorage.getItem(NOTES_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  });
  const lastTapRef = useRef({ day: null, time: 0 });
  const clickTimeoutRef = useRef(null);
  const ignoreClickUntilRef = useRef(0);
  const dayButtonRefs = useRef({});
  const noteInputRef = useRef(null);

  const clearClickTimeout = () => {
    if (clickTimeoutRef.current) {
      clearTimeout(clickTimeoutRef.current);
      clickTimeoutRef.current = null;
    }
  };

  const activeMonth = viewDate.getMonth();
  const activeYear = viewDate.getFullYear();
  const today = useMemo(() => new Date(), []);
  const monthData = MONTHS[activeMonth];
  const daysInMonth = useMemo(
    () => new Date(activeYear, activeMonth + 1, 0).getDate(),
    [activeMonth, activeYear],
  );
  const cells = useMemo(
    () => getMonthCells(activeYear, activeMonth),
    [activeYear, activeMonth],
  );
  const weekRows = useMemo(() => {
    const rows = [];

    for (let i = 0; i < cells.length; i += 7) {
      rows.push(cells.slice(i, i + 7));
    }

    return rows;
  }, [cells]);

  useEffect(() => {
    setSelectedStart(null);
    setSelectedEnd(null);
    setExpandedDate(null);
    setFocusedDay(1);

    clearClickTimeout();
  }, [activeMonth, activeYear]);

  useEffect(() => {
    setFocusedDay((current) => {
      const fallback = current ?? 1;
      return Math.min(Math.max(fallback, 1), daysInMonth);
    });
  }, [daysInMonth]);

  useEffect(() => {
    return () => {
      clearClickTimeout();
    };
  }, []);

  useEffect(() => {
    const handleOutsideClick = () => setExpandedDate(null);
    window.addEventListener("click", handleOutsideClick);

    return () => window.removeEventListener("click", handleOutsideClick);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(userNotes));
    } catch {}
  }, [userNotes]);

  useEffect(() => {
    let isCancelled = false;

    const extractColorFromHero = async () => {
      try {
        const { Vibrant } = await import("node-vibrant/browser");
        const palette = await Vibrant.from(monthData.heroImage, {
          crossOrigin: "anonymous",
        }).getPalette();

        const swatch =
          palette.Vibrant ||
          palette.DarkVibrant ||
          palette.Muted ||
          palette.LightVibrant ||
          palette.DarkMuted ||
          palette.LightMuted;

        if (!swatch || isCancelled) {
          return;
        }

        const background = swatch.hex;
        const backgroundRgb = swatch.rgb.map((channel) => Math.round(channel));
        const readable = pickAccessibleTextColor(backgroundRgb);

        setNoteCardTheme({
          background,
          color: readable.color,
          subtle: readable.subtle,
          border:
            readable.color === "#ffffff"
              ? "rgba(255, 255, 255, 0.25)"
              : "rgba(0, 0, 0, 0.22)",
        });
      } catch {
        if (!isCancelled) {
          setNoteCardTheme(DEFAULT_NOTE_CARD_THEME);
        }
      }
    };

    extractColorFromHero();

    return () => {
      isCancelled = true;
    };
  }, [monthData.heroImage]);

  const selectedDays = useMemo(() => {
    if (selectedStart === null) {
      return [];
    }

    if (selectedEnd === null) {
      return [selectedStart];
    }

    return Array.from(
      { length: selectedEnd - selectedStart + 1 },
      (_, i) => selectedStart + i,
    );
  }, [selectedStart, selectedEnd]);

  const selectedEntries = useMemo(() => {
    return selectedDays.flatMap((day) => {
      const dateKey = getDateKey(activeYear, activeMonth, day);
      const customEntries = (userNotes[dateKey] ?? []).map(
        (text, noteIndex) => ({
          day,
          dateKey,
          noteIndex,
          text,
        }),
      );

      return customEntries;
    });
  }, [activeMonth, activeYear, selectedDays, userNotes]);

  const selectionLabel = useMemo(() => {
    if (selectedStart === null) {
      return "No date selected";
    }

    if (selectedEnd === null) {
      return `${monthData.name} ${selectedStart}, ${activeYear}`;
    }

    return `${monthData.name} ${selectedStart} - ${monthData.name} ${selectedEnd}, ${activeYear}`;
  }, [activeYear, monthData.name, selectedEnd, selectedStart]);

  const goToPreviousMonth = () => {
    setNavDirection(-1);

    if (typeof document !== "undefined" && "startViewTransition" in document) {
      document.startViewTransition(() => {
        setViewDate(
          (current) =>
            new Date(current.getFullYear(), current.getMonth() - 1, 1),
        );
      });
      return;
    }

    setViewDate(
      (current) => new Date(current.getFullYear(), current.getMonth() - 1, 1),
    );
  };

  const goToNextMonth = () => {
    setNavDirection(1);

    if (typeof document !== "undefined" && "startViewTransition" in document) {
      document.startViewTransition(() => {
        setViewDate(
          (current) =>
            new Date(current.getFullYear(), current.getMonth() + 1, 1),
        );
      });
      return;
    }

    setViewDate(
      (current) => new Date(current.getFullYear(), current.getMonth() + 1, 1),
    );
  };

  const clearSelection = () => {
    setSelectedStart(null);
    setSelectedEnd(null);
  };

  const handleAddNote = () => {
    const trimmed = noteInput.trim();

    if (!trimmed || selectedDays.length === 0) {
      return;
    }

    setUserNotes((current) => {
      const next = { ...current };

      selectedDays.forEach((day) => {
        const dateKey = getDateKey(activeYear, activeMonth, day);
        const existing = next[dateKey] ?? [];
        next[dateKey] = [...existing, trimmed];
      });

      return next;
    });

    setNoteInput("");
  };

  const handleDeleteNote = (dateKey, noteIndex) => {
    setUserNotes((current) => {
      const notesForDate = current[dateKey] ?? [];

      if (noteIndex < 0 || noteIndex >= notesForDate.length) {
        return current;
      }

      const nextNotesForDate = notesForDate.filter((_, i) => i !== noteIndex);
      const next = { ...current };

      if (nextNotesForDate.length === 0) {
        delete next[dateKey];
      } else {
        next[dateKey] = nextNotesForDate;
      }

      return next;
    });
  };

  const focusDayButton = (day) => {
    requestAnimationFrame(() => {
      dayButtonRefs.current[day]?.focus();
    });
  };

  const openNoteComposer = (day) => {
    setSelectedStart(day);
    setSelectedEnd(null);
    setExpandedDate(day);
    setFocusedDay(day);

    requestAnimationFrame(() => {
      noteInputRef.current?.focus();
    });
  };

  const moveFocusBy = (fromDay, delta) => {
    const target = Math.min(daysInMonth, Math.max(1, fromDay + delta));

    if (target === fromDay) {
      return;
    }

    setFocusedDay(target);
    focusDayButton(target);
  };

  const handleDayKeyDown = (day, event) => {
    const key = event.key.toLowerCase();

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      moveFocusBy(day, -1);
      return;
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      moveFocusBy(day, 1);
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      moveFocusBy(day, -7);
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      moveFocusBy(day, 7);
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      handleDayExpand(day);
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      setExpandedDate(null);
      return;
    }

    if (key === "n") {
      event.preventDefault();
      openNoteComposer(day);
    }
  };

  const handleCalendarKeyDown = (event) => {
    const key = event.key.toLowerCase();
    const isTypingTarget =
      event.target instanceof HTMLElement &&
      ["textarea", "input"].includes(event.target.tagName.toLowerCase());

    if (event.key === "Escape") {
      setExpandedDate(null);
      return;
    }

    if (key === "n" && !isTypingTarget && focusedDay) {
      event.preventDefault();
      openNoteComposer(focusedDay);
    }
  };

  const handleDaySelect = (day) => {
    if (selectedStart === null || selectedEnd !== null) {
      setSelectedStart(day);
      setSelectedEnd(null);
      return;
    }

    if (day < selectedStart) {
      setSelectedEnd(selectedStart);
      setSelectedStart(day);
      return;
    }

    setSelectedEnd(day);
  };

  const handleDayExpand = (day) => {
    setExpandedDate((current) => (current === day ? null : day));
  };

  const handleDayTouchEnd = (day, event) => {
    event.stopPropagation();
    const now = Date.now();
    const isSameDay = lastTapRef.current.day === day;
    const delta = now - lastTapRef.current.time;

    if (isSameDay && delta < 320) {
      clearClickTimeout();
      ignoreClickUntilRef.current = now + 350;
      handleDayExpand(day);
      lastTapRef.current = { day: null, time: 0 };
      return;
    }

    lastTapRef.current = { day, time: now };
  };

  const isInSelection = (day) => {
    if (selectedStart === null) {
      return false;
    }

    if (selectedEnd === null) {
      return day === selectedStart;
    }

    return day >= selectedStart && day <= selectedEnd;
  };

  const isSelectionEdge = (day) => {
    if (selectedStart === null) {
      return false;
    }

    if (selectedEnd === null) {
      return day === selectedStart;
    }

    return day === selectedStart || day === selectedEnd;
  };

  const getExpandClasses = (index) => {
    const column = index % 7;
    const spanClass = column >= 5 ? "is-expanded-2" : "is-expanded-3";
    return `is-expanded ${spanClass}`;
  };

  const getHolidayName = (day) => {
    const month = String(activeMonth + 1).padStart(2, "0");
    const date = String(day).padStart(2, "0");
    return HOLIDAYS_BY_MONTH_DAY[`${month}-${date}`] ?? null;
  };

  const handleSelectWeek = (week) => {
    const validDays = week.filter((value) => value !== null);

    if (validDays.length === 0) {
      return;
    }

    const start = validDays[0];
    const end = validDays[validDays.length - 1];

    setSelectedStart(start);
    setSelectedEnd(end);
    setFocusedDay(start);
    focusDayButton(start);
  };

  return (
    <section
      className="calendar-shell"
      aria-label="Monthly calendar"
      onKeyDown={handleCalendarKeyDown}
    >
      <CalendarHeader
        monthName={monthData.name}
        year={activeYear}
        onPrevious={goToPreviousMonth}
        onNext={goToNextMonth}
      />

      <article
        className="hero-card"
        style={{ backgroundImage: `url(${monthData.heroImage})` }}
      >
        <div className="hero-overlay" />
        <div className="hero-content">
          <p className="hero-label">Editorial Review</p>
          <h2>
            {monthData.name} {activeYear}
          </h2>
          <p>{monthData.note}</p>
        </div>
      </article>

      <div className="calendar-content">
        <section
          className="month-panel"
          aria-label={`${monthData.name} ${activeYear}`}
        >
          <div className="weekday-grid" aria-hidden="true">
            {WEEKDAYS.map((weekday) => (
              <span key={weekday}>{weekday}</span>
            ))}
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${activeYear}-${activeMonth}`}
              className="days-grid"
              initial={{ x: navDirection * 56, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: navDirection * -56, opacity: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              {weekRows.map((week, rowIndex) => {
                const hasAnyDay = week.some((value) => value !== null);

                return (
                  <div
                    key={`${activeYear}-${activeMonth}-row-${rowIndex}`}
                    className="week-row"
                  >
                    {week.map((day, colIndex) => {
                      const cellIndex = rowIndex * 7 + colIndex;

                      if (!day) {
                        return (
                          <div
                            key={`${monthData.name}-${cellIndex}`}
                            className="day-cell is-empty"
                          />
                        );
                      }

                      const inSelection = isInSelection(day);
                      const isEdge = isSelectionEdge(day);
                      const isExpanded = expandedDate === day;
                      const isAnotherExpanded =
                        expandedDate !== null && !isExpanded;
                      const dayKey = getDateKey(activeYear, activeMonth, day);
                      const customDayNotes = userNotes[dayKey] ?? [];
                      const holidayName = getHolidayName(day);
                      const isToday =
                        activeYear === today.getFullYear() &&
                        activeMonth === today.getMonth() &&
                        day === today.getDate();
                      const noteIntensity = getDayNoteIntensity(customDayNotes);
                      const moodLevel =
                        getMoodLevelFromIntensity(noteIntensity);
                      const expandClass = isExpanded
                        ? getExpandClasses(colIndex)
                        : "";

                      return (
                        <motion.button
                          layout="position"
                          key={`${monthData.name}-${cellIndex}`}
                          type="button"
                          className={`day-cell day-button ${inSelection ? "is-selected" : ""} ${isEdge ? "is-edge" : ""} ${isToday ? "is-today" : ""} ${expandClass} ${isAnotherExpanded ? "is-dimmed" : ""}`}
                          ref={(element) => {
                            dayButtonRefs.current[day] = element;
                          }}
                          onFocus={() => setFocusedDay(day)}
                          onKeyDown={(event) => handleDayKeyDown(day, event)}
                          onClick={(event) => {
                            event.stopPropagation();

                            if (Date.now() < ignoreClickUntilRef.current) {
                              return;
                            }

                            setFocusedDay(day);
                            clearClickTimeout();

                            clickTimeoutRef.current = setTimeout(() => {
                              handleDaySelect(day);
                              clickTimeoutRef.current = null;
                            }, 210);
                          }}
                          onDoubleClick={(event) => {
                            event.stopPropagation();

                            setFocusedDay(day);
                            clearClickTimeout();

                            handleDayExpand(day);
                          }}
                          onTouchEnd={(event) => handleDayTouchEnd(day, event)}
                          transition={{
                            type: "spring",
                            stiffness: 210,
                            damping: 24,
                            mass: 0.9,
                          }}
                        >
                          <div className="day-head">
                            <span className="day-number">{day}</span>
                            <MoodDot level={moodLevel} score={noteIntensity} />
                          </div>

                          {holidayName && (
                            <span className="holiday-pill" title={holidayName}>
                              {holidayName}
                            </span>
                          )}

                          <motion.div
                            className="expanded-content"
                            initial={false}
                            animate={{
                              opacity: isExpanded ? 1 : 0,
                              y: isExpanded ? 0 : -4,
                              maxHeight: isExpanded ? 420 : 0,
                              marginTop: isExpanded ? 10 : 0,
                            }}
                            transition={{ duration: 0.14, ease: "easeOut" }}
                            style={{
                              overflow: "hidden",
                              pointerEvents: isExpanded ? "auto" : "none",
                            }}
                          >
                            {holidayName && (
                              <p className="expanded-holiday">{holidayName}</p>
                            )}

                            <h4>Your Notes</h4>
                            {customDayNotes.length > 0 ? (
                              <ul className="expanded-note-list">
                                {customDayNotes.map((noteText, noteIndex) => (
                                  <li key={`${day}-note-${noteIndex}`}>
                                    {noteText}
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              <p className="expanded-empty">
                                No personal notes
                              </p>
                            )}
                          </motion.div>
                        </motion.button>
                      );
                    })}

                    <button
                      type="button"
                      className="week-end-cap"
                      onClick={() => handleSelectWeek(week)}
                      disabled={!hasAnyDay}
                      aria-label={`Select week ${rowIndex + 1}`}
                    />
                  </div>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </section>

        <NotesPanel
          selectionLabel={selectionLabel}
          selectedStart={selectedStart}
          selectedEntries={selectedEntries}
          monthName={monthData.name}
          noteCardTheme={noteCardTheme}
          onClearSelection={clearSelection}
          onDeleteNote={handleDeleteNote}
          noteInput={noteInput}
          onNoteInputChange={(event) => setNoteInput(event.target.value)}
          onAddNote={handleAddNote}
          disableAddNote={selectedDays.length === 0 || !noteInput.trim()}
          noteInputRef={noteInputRef}
        />
      </div>

      <ShortcutLegend />
    </section>
  );
}

export default Calendar;
