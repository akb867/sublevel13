import { useEffect, useRef, useState } from "react";
import "./App.css";

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "");

const rooms = {
  corridor: {
    title: "Main Corridor",
    image: "/assets/scenes/main-corridor-v2.png"
  },

  service: {
    title: "Service Level",
    image: "/assets/scenes/service-level.png"
  },

  records: {
    title: "Records Room",
    image: "/assets/scenes/record-room.png"
  },

  laboratory: {
    title: "Specimen Laboratory",
    image: "/assets/scenes/specimen-lab.png"
  },

  electrical: {
    title: "Electrical Room",
    image: "/assets/scenes/electrical-room.png"
  },

  security: {
    title: "Security Office",
    image: "/assets/scenes/security-office.png"
  },

  exit: {
    title: "Emergency Exit",
    image: "/assets/scenes/emergency-exit.png"
  }
};

function App() {
  const [gameStarted, setGameStarted] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(600);
  const [gameCompleted, setGameCompleted] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [currentRoom, setCurrentRoom] = useState("corridor");
  const [roomApproachActive, setRoomApproachActive] = useState(false);
  const [roomTransitionActive, setRoomTransitionActive] = useState(false);
  const [loadingTitle, setLoadingTitle] = useState("");
  const [notice, setNotice] = useState("");
  const [puzzleOpen, setPuzzleOpen] = useState(false);
  const [puzzleAnswer, setPuzzleAnswer] = useState("");
  const [puzzleFeedback, setPuzzleFeedback] = useState("");
  const [archiveValidationLoading, setArchiveValidationLoading] = useState(false);
  const [keycardAcquired, setKeycardAcquired] = useState(false);
  const [specimenPuzzleOpen, setSpecimenPuzzleOpen] = useState(false);
  const [specimenAnswer, setSpecimenAnswer] = useState("");
  const [specimenFeedback, setSpecimenFeedback] = useState("");
  const [specimenValidationLoading, setSpecimenValidationLoading] = useState(false);
  const [fuseAcquired, setFuseAcquired] = useState(false);
  const [powerRestored, setPowerRestored] = useState(false);
  const [authorizationPuzzleOpen, setAuthorizationPuzzleOpen] = useState(false);
  const [authorizationAnswer, setAuthorizationAnswer] = useState("");
  const [authorizationFeedback, setAuthorizationFeedback] = useState("");
  const [authorizationValidationLoading, setAuthorizationValidationLoading] = useState(false);
  const [exitAuthorized, setExitAuthorized] = useState(false);
  const typingAudioRef = useRef(null);
  const walkingAudioRef = useRef(null);
  const doorAudioRef = useRef(null);
  const backgroundAudioRef = useRef(null);
  const backgroundMusicActiveRef = useRef(false);
  const startBackgroundMusicRef = useRef(null);
  const stopBackgroundMusicRef = useRef(null);

  useEffect(() => {
    if (!gameStarted || gameCompleted || gameOver) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setTimeRemaining((remaining) => Math.max(remaining - 1, 0));
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [gameStarted, gameCompleted, gameOver]);

  useEffect(() => {
    const typingAudio = new Audio("/assets/audio/typing.mp3");
    const walkingAudio = new Audio("/assets/audio/walking.mp3");
    const doorAudio = new Audio("/assets/audio/door.mp3");
    const backgroundAudio = new Audio("/assets/audio/background.wav");

    typingAudio.preload = "auto";
    walkingAudio.preload = "auto";
    doorAudio.preload = "auto";
    backgroundAudio.preload = "metadata";
    typingAudio.volume = 0.55;
    typingAudio.loop = true;
    walkingAudio.volume = 0.7;
    doorAudio.volume = 0.8;
    backgroundAudio.volume = 0.3;

    typingAudioRef.current = typingAudio;
    walkingAudioRef.current = walkingAudio;
    doorAudioRef.current = doorAudio;
    backgroundAudioRef.current = backgroundAudio;

    let playbackTimeoutId;
    let silenceTimeoutId;

    function stopBackgroundMusic() {
      backgroundMusicActiveRef.current = false;
      window.clearTimeout(playbackTimeoutId);
      window.clearTimeout(silenceTimeoutId);
      backgroundAudio.pause();
      backgroundAudio.currentTime = 0;
      backgroundAudio.volume = 0.3;
    }

    function playBackgroundSegment() {
      if (!backgroundMusicActiveRef.current) {
        return;
      }

      if (backgroundAudio.ended) {
        backgroundAudio.currentTime = 0;
      }
      backgroundAudio.volume = 0.3;
      backgroundAudio.play().then(() => {
        if (!backgroundMusicActiveRef.current) {
          backgroundAudio.pause();
          return;
        }

        playbackTimeoutId = window.setTimeout(() => {
          if (!backgroundMusicActiveRef.current) {
            return;
          }

          backgroundAudio.pause();
          silenceTimeoutId = window.setTimeout(playBackgroundSegment, 5000);
        }, 5000);
      }).catch((error) => {
        if (error.name !== "AbortError") {
          console.error("Unable to play background audio", error);
        }
      });
    }

    function startBackgroundMusic() {
      stopBackgroundMusic();
      backgroundMusicActiveRef.current = true;
      backgroundAudio.volume = 0;
      backgroundAudio.currentTime = 0;
      backgroundAudio.play().then(() => {
        if (!backgroundMusicActiveRef.current) {
          backgroundAudio.pause();
          return;
        }

        playbackTimeoutId = window.setTimeout(() => {
          if (!backgroundMusicActiveRef.current) {
            return;
          }

          backgroundAudio.pause();
          backgroundAudio.currentTime = 0;
          playBackgroundSegment();
        }, 5000);
      }).catch((error) => {
        if (error.name !== "AbortError") {
          console.error("Unable to start background audio", error);
        }
      });
    };

    startBackgroundMusicRef.current = startBackgroundMusic;
    stopBackgroundMusicRef.current = stopBackgroundMusic;

    return () => {
      stopBackgroundMusic();
      [typingAudio, walkingAudio, doorAudio, backgroundAudio].forEach((audio) => {
        audio.pause();
      });
      typingAudioRef.current = null;
      walkingAudioRef.current = null;
      doorAudioRef.current = null;
      backgroundAudioRef.current = null;
      startBackgroundMusicRef.current = null;
      stopBackgroundMusicRef.current = null;
    };
  }, []);

  useEffect(() => {
    if ((gameOver || gameCompleted) && stopBackgroundMusicRef.current) {
      stopBackgroundMusicRef.current();
    }
  }, [gameOver, gameCompleted]);

  useEffect(() => {
    if (timeRemaining === 0 && !gameCompleted) {
      setGameOver(true);
    }
  }, [timeRemaining, gameCompleted]);

  const room = rooms[currentRoom];
  const formattedTime = `${String(Math.floor(timeRemaining / 60)).padStart(2, "0")}:${String(timeRemaining % 60).padStart(2, "0")}`;

  function playAudio(audioRef, label) {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    audio.pause();
    audio.currentTime = 0;
    audio.play().catch((error) => {
      if (error.name !== "AbortError") {
        console.error(`Unable to play ${label} audio`, error);
      }
    });
  }

  function startGame() {
    setGameCompleted(false);
    setGameStarted(true);
    if (startBackgroundMusicRef.current) {
      startBackgroundMusicRef.current();
    }
  }

  function handleAnswerChange(setAnswer, event) {
    setAnswer(event.target.value);
  }

  function startTypingAudio() {
    const audio = typingAudioRef.current;
    if (!audio) {
      return;
    }

    audio.currentTime = 0;
    audio.play().catch((error) => {
      if (error.name !== "AbortError") {
        console.error("Unable to play typing audio", error);
      }
    });
  }

  function stopTypingAudio() {
    const audio = typingAudioRef.current;
    if (!audio) {
      return;
    }

    audio.pause();
    audio.currentTime = 0;
  }

  function moveToRoom(roomId) {
    if (roomApproachActive || roomTransitionActive || roomId === currentRoom) {
      return;
    }

    stopTypingAudio();
    playAudio(doorAudioRef, "door");
    playAudio(walkingAudioRef, "walking");
    setNotice("");
    setPuzzleOpen(false);
    setSpecimenPuzzleOpen(false);
    setAuthorizationPuzzleOpen(false);
    setLoadingTitle(rooms[roomId].title);
    setRoomApproachActive(true);

    window.setTimeout(() => {
      setRoomApproachActive(false);
      setRoomTransitionActive(true);
      window.setTimeout(() => {
        setCurrentRoom(roomId);
        window.setTimeout(() => {
          setRoomTransitionActive(false);
          setLoadingTitle("");
        }, 450);
      }, 50);
    }, 550);
  }

  function showNotice(message) {
    setNotice(message);
  }

  function openArchivePuzzle() {
    setNotice("");
    setPuzzleAnswer("");
    setPuzzleFeedback(
      keycardAcquired
        ? "ACCESS GRANTED — Laboratory keycard acquired."
        : ""
    );
    startTypingAudio();
    setPuzzleOpen(true);
  }

  async function submitArchiveAnswer(event) {
    event.preventDefault();

    if (keycardAcquired) {
      setPuzzleFeedback("ACCESS GRANTED — Laboratory keycard acquired.");
      return;
    }

    setArchiveValidationLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/puzzles/records/validate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ answer: puzzleAnswer })
      });
      const result = await response.json();

      if (result.correct) {
        setKeycardAcquired(true);
        setPuzzleFeedback("ACCESS GRANTED — Laboratory keycard acquired.");
      } else {
        setPuzzleFeedback("ACCESS DENIED — Review the trial sequence.");
      }
    } catch {
      setPuzzleFeedback("CONNECTION ERROR — Validation server unavailable.");
    } finally {
      setArchiveValidationLoading(false);
    }
  }

  function openSpecimenPuzzle() {
    setNotice("");
    setSpecimenAnswer("");
    setSpecimenFeedback(
      fuseAcquired
        ? "STABILIZATION COMPLETE — Emergency fuse acquired."
        : ""
    );
    startTypingAudio();
    setSpecimenPuzzleOpen(true);
  }

  async function submitSpecimenAnswer(event) {
    event.preventDefault();

    if (fuseAcquired) {
      setSpecimenFeedback("STABILIZATION COMPLETE — Emergency fuse acquired.");
      return;
    }

    setSpecimenValidationLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/puzzles/specimen/validate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ answer: specimenAnswer })
      });
      const result = await response.json();

      if (result.correct) {
        setFuseAcquired(true);
        setSpecimenFeedback("STABILIZATION COMPLETE — Emergency fuse acquired.");
      } else {
        setSpecimenFeedback("STABILIZATION FAILED — Sequence value rejected.");
      }
    } catch {
      setSpecimenFeedback("CONNECTION ERROR — Validation server unavailable.");
    } finally {
      setSpecimenValidationLoading(false);
    }
  }

  function inspectElectricalPanel() {
    if (!fuseAcquired) {
      showNotice("The main fuse is missing. Emergency power cannot be restored.");
      return;
    }

    if (powerRestored) {
      showNotice("The electrical system is operating normally.");
      return;
    }

    setPowerRestored(true);
    showNotice("Fuse installed. Emergency power has been restored.");
  }

  function openAuthorizationPuzzle() {
    setNotice("");
    setAuthorizationAnswer("");
    setAuthorizationFeedback(
      exitAuthorized
        ? "AUTHORIZATION ACCEPTED — Emergency exit unlocked."
        : ""
    );
    startTypingAudio();
    setAuthorizationPuzzleOpen(true);
  }

  async function submitAuthorizationAnswer(event) {
    event.preventDefault();

    if (exitAuthorized) {
      setAuthorizationFeedback("AUTHORIZATION ACCEPTED — Emergency exit unlocked.");
      return;
    }

    setAuthorizationValidationLoading(true);

    try {
      const response = await fetch(`${API_BASE_URL}/api/puzzles/security/validate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ answer: authorizationAnswer })
      });
      const result = await response.json();

      if (result.correct) {
        setExitAuthorized(true);
        setAuthorizationFeedback("AUTHORIZATION ACCEPTED — Emergency exit unlocked.");
      } else {
        setAuthorizationFeedback("AUTHORIZATION DENIED — Invalid emergency access code.");
      }
    } catch {
      setAuthorizationFeedback("CONNECTION ERROR — Validation server unavailable.");
    } finally {
      setAuthorizationValidationLoading(false);
    }
  }

  if (gameCompleted) {
    return (
      <main
        className={roomApproachActive ? "game is-approaching" : "game"}
        style={{
          backgroundImage: `url("${room.image}")`
        }}
      >
        <div className="scene-darkness" />
        <section className="location-card">
          <p className="location-label">CONTAINMENT FACILITY</p>
          <h1>YOU ESCAPED</h1>
          <p>
            Emergency lockdown has been disabled. You escaped Sublevel 13
            before permanent containment.
          </p>
          <p>PUZZLES COMPLETED: 3 / 3</p>
          <button type="button" onClick={() => window.location.reload()}>
            Play Again
          </button>
        </section>
      </main>
    );
  }

  if (gameOver && !gameCompleted) {
    return (
      <main
        className="game"
        style={{
          backgroundImage: `url("${room.image}")`
        }}
      >
        <div className="scene-darkness" />
        <section className="location-card">
          <p className="location-label">PERMANENT LOCKDOWN</p>
          <h1>TIME EXPIRED</h1>
          <p>The containment system has permanently sealed Sublevel 13.</p>
          <button type="button" onClick={() => window.location.reload()}>
            Try Again
          </button>
        </section>
      </main>
    );
  }

  return (
    <main className="game">
      <header className="hud">
        <div className="game-title">
          <span className="warning-light" />
          SUBLEVEL 13
        </div>

        <div className="warning-message">
          CONTAINMENT FAILURE
        </div>

        <div className="timer">{formattedTime}</div>
      </header>

      <div
        className={roomApproachActive ? "scene-layer is-approaching" : "scene-layer"}
        style={{
          backgroundImage: `url("${room.image}")`
        }}
      >
      <div className="scene-darkness" />

      {gameStarted && (
        <div className="room-indicator">
          {room.title}
        </div>
      )}

      {!gameStarted && (
        <section className="location-card">
          <p className="location-label">CURRENT LOCATION</p>

          <h1>MAIN CORRIDOR</h1>

          <p>
            Emergency power is failing. Search the floor and restore
            access to the emergency exit.
          </p>

          <button
            type="button"
            onClick={startGame}
          >
            Enter Floor
          </button>
        </section>
      )}

      {gameStarted && currentRoom === "corridor" && (
        <>
          <button
            type="button"
            className="hotspot records-hotspot"
            aria-label="Enter the Records Room"
            onClick={() => moveToRoom("records")}
          >
            <span>Enter Records Room</span>
          </button>

          <button
            type="button"
            className="hotspot laboratory-hotspot"
            aria-label={
              keycardAcquired
                ? "Enter the Specimen Laboratory"
                : "Inspect the Specimen Laboratory"
            }
            onClick={() => {
              if (keycardAcquired) {
                moveToRoom("laboratory");
              } else {
                showNotice(
                  "The Specimen Laboratory is sealed. A keycard is required."
                );
              }
            }}
          >
            <span>
              {keycardAcquired
                ? "Enter Specimen Laboratory"
                : "Specimen Laboratory — Locked"}
            </span>
          </button>

          <button
            type="button"
            className="hotspot"
            aria-label="Enter Service Level"
            style={{
              top: "29%",
              left: "41%",
              width: "18%",
              height: "34%"
            }}
            onClick={() => moveToRoom("service")}
          >
            <span>Enter Service Level</span>
          </button>
        </>
      )}

      {gameStarted && currentRoom === "service" && (
        <>
          <button
            type="button"
            className="hotspot"
            aria-label="Enter Electrical Room"
            style={{
              top: "14%",
              left: "10%",
              width: "19%",
              height: "70%"
            }}
            onClick={() => moveToRoom("electrical")}
          >
            <span>Enter Electrical Room</span>
          </button>

          <button
            type="button"
            className="hotspot"
            aria-label={
              powerRestored
                ? "Enter the Security Office"
                : "Inspect the Security Office"
            }
            style={{
              top: "14%",
              left: "78%",
              width: "18%",
              height: "68%"
            }}
            onClick={() => {
              if (powerRestored) {
                moveToRoom("security");
              } else {
                showNotice("The Security Office has no power.");
              }
            }}
          >
            <span>
              {powerRestored
                ? "Enter Security Office"
                : "Security Office — No Power"}
            </span>
          </button>

          <button
            type="button"
            className="navigation-button"
            onClick={() => moveToRoom("corridor")}
          >
            ← Return to Main Corridor
          </button>
        </>
      )}

      {gameStarted && currentRoom === "records" && (
        <>
          <button
            type="button"
            className="hotspot records-desk-hotspot"
            aria-label="Inspect the records desk"
            onClick={openArchivePuzzle}
          >
            <span>Inspect Documents</span>
          </button>

          <button
            type="button"
            className="hotspot filing-cabinet-hotspot"
            aria-label="Inspect the filing cabinet"
            onClick={() =>
              showNotice(
                "The filing cabinet is locked with a three-digit combination."
              )
            }
          >
            <span>Locked Filing Cabinet</span>
          </button>

          <button
            type="button"
            className="navigation-button"
            onClick={() => moveToRoom("corridor")}
          >
            ← Return to Corridor
          </button>
        </>
      )}

      {gameStarted && currentRoom === "laboratory" && (
        <>
          <button
            type="button"
            className="hotspot"
            aria-label="Inspect Laboratory Terminal"
            style={{
              top: "42%",
              left: "40%",
              width: "22%",
              height: "24%"
            }}
            onClick={openSpecimenPuzzle}
          >
            <span>Inspect Laboratory Terminal</span>
          </button>

          <button
            type="button"
            className="hotspot"
            aria-label="Inspect Supply Cabinet"
            style={{
              top: "30%",
              left: "75%",
              width: "15%",
              height: "38%"
            }}
            onClick={() =>
              showNotice("The supply cabinet is magnetically sealed.")
            }
          >
            <span>Inspect Supply Cabinet</span>
          </button>

          <button
            type="button"
            className="navigation-button"
            onClick={() => moveToRoom("corridor")}
          >
            ← Return to Corridor
          </button>
        </>
      )}

      {gameStarted && currentRoom === "electrical" && (
        <>
          <button
            type="button"
            className="hotspot"
            aria-label="Inspect Electrical Panel"
            style={{
              top: "30%",
              left: "35%",
              width: "30%",
              height: "40%"
            }}
            onClick={inspectElectricalPanel}
          >
            <span>Inspect Electrical Panel</span>
          </button>

          <button
            type="button"
            className="navigation-button"
            onClick={() => moveToRoom("service")}
          >
            ← Return to Service Level
          </button>
        </>
      )}

      {gameStarted && currentRoom === "security" && (
        <>
          <button
            type="button"
            className="hotspot"
            aria-label="Access Security Terminal"
            style={{
              top: "38%",
              left: "37%",
              width: "27%",
              height: "27%"
            }}
            onClick={openAuthorizationPuzzle}
          >
            <span>Access Security Terminal</span>
          </button>

          <button
            type="button"
            className="hotspot"
            aria-label="Proceed to Emergency Exit"
            style={{
              top: "35%",
              left: "75%",
              width: "15%",
              height: "35%"
            }}
            onClick={() => {
              if (exitAuthorized) {
                moveToRoom("exit");
              } else {
                showNotice("Emergency-exit authorization is required.");
              }
            }}
          >
            <span>Proceed to Emergency Exit</span>
          </button>

          <button
            type="button"
            className="navigation-button"
            onClick={() => moveToRoom("service")}
          >
            ← Return to Service Level
          </button>
        </>
      )}

      {gameStarted && currentRoom === "exit" && (
        <>
          <button
            type="button"
            className="hotspot"
            aria-label="Open Emergency Exit"
            style={{
              top: "20%",
              left: "35%",
              width: "30%",
              height: "55%"
            }}
            onClick={() => {
              if (exitAuthorized) {
                setGameCompleted(true);
              } else {
                showNotice("Emergency-exit authorization is required.");
              }
            }}
          >
            <span>Open Emergency Exit</span>
          </button>

          <button
            type="button"
            className="navigation-button"
            onClick={() => moveToRoom("security")}
          >
            ← Return to Security Office
          </button>
        </>
      )}

      {gameStarted && (
        <img
          className={roomApproachActive ? "pov-hands is-stepping" : "pov-hands"}
          src="/assets/ui/pov-hands-transparent.png"
          alt=""
          aria-hidden="true"
          draggable={false}
          style={{
            position: "absolute",
            left: "50%",
            bottom: 0,
            transform: "translateX(-50%)",
            width: "min(92vw, 1050px)",
            height: "42vh",
            objectFit: "contain",
            objectPosition: "center bottom",
            pointerEvents: "none",
            userSelect: "none",
            zIndex: 1
          }}
        />
      )}
      </div>

      {notice && (
        <div className="notice">
          <p>{notice}</p>

          <button type="button" onClick={() => setNotice("")}>
            Close
          </button>
        </div>
      )}

      {puzzleOpen && (
        <div
          className="notice"
          role="dialog"
          aria-modal="true"
          aria-labelledby="archive-puzzle-title"
        >
          <h2 id="archive-puzzle-title">ARCHIVE FILE R-07</h2>
          <p>
            The dosage used during each trial was twice the previous amount:
            3 mg, 6 mg, 12 mg, 24 mg. Enter the dosage used during the fifth
            trial.
          </p>

          <form onSubmit={submitArchiveAnswer}>
            <label htmlFor="archive-answer">Dosage (mg)</label>
            <input
              id="archive-answer"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={puzzleAnswer}
              onChange={(event) => handleAnswerChange(setPuzzleAnswer, event)}
              disabled={keycardAcquired || archiveValidationLoading}
            />
            <button
              type="submit"
              disabled={keycardAcquired || archiveValidationLoading}
            >
              {archiveValidationLoading ? "Validating..." : "Submit"}
            </button>
            <button
              type="button"
              onClick={() => {
                stopTypingAudio();
                setPuzzleOpen(false);
              }}
            >
              Close
            </button>
          </form>

          {puzzleFeedback && <p role="status">{puzzleFeedback}</p>}
        </div>
      )}

      {specimenPuzzleOpen && (
        <div
          className="notice"
          role="dialog"
          aria-modal="true"
          aria-labelledby="specimen-puzzle-title"
        >
          <h2 id="specimen-puzzle-title">SPECIMEN GROWTH SEQUENCE</h2>
          <p>
            The recorded specimen growth values are 1, 1, 2, 3, 5. Enter the
            next value required by the stabilization system.
          </p>

          <form onSubmit={submitSpecimenAnswer}>
            <label htmlFor="specimen-answer">Sequence value</label>
            <input
              id="specimen-answer"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={specimenAnswer}
              onChange={(event) => handleAnswerChange(setSpecimenAnswer, event)}
              disabled={fuseAcquired || specimenValidationLoading}
            />
            <button
              type="submit"
              disabled={fuseAcquired || specimenValidationLoading}
            >
              {specimenValidationLoading ? "Validating..." : "Submit"}
            </button>
            <button
              type="button"
              onClick={() => {
                stopTypingAudio();
                setSpecimenPuzzleOpen(false);
              }}
            >
              Close
            </button>
          </form>

          {specimenFeedback && <p role="status">{specimenFeedback}</p>}
        </div>
      )}

      {authorizationPuzzleOpen && (
        <div
          className="notice"
          role="dialog"
          aria-modal="true"
          aria-labelledby="authorization-puzzle-title"
        >
          <h2 id="authorization-puzzle-title">
            EMERGENCY EXIT AUTHORIZATION
          </h2>
          <p>
            The security protocol converts each letter into its position in
            the alphabet, where A = 1, B = 2, and C = 3. Convert the word EXIT
            into its numerical access code.
          </p>

          <form onSubmit={submitAuthorizationAnswer}>
            <label htmlFor="authorization-answer">Access code</label>
            <input
              id="authorization-answer"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={authorizationAnswer}
              onChange={(event) =>
                handleAnswerChange(setAuthorizationAnswer, event)
              }
              disabled={exitAuthorized || authorizationValidationLoading}
            />
            <button
              type="submit"
              disabled={exitAuthorized || authorizationValidationLoading}
            >
              {authorizationValidationLoading ? "Validating..." : "Submit"}
            </button>
            <button
              type="button"
              onClick={() => {
                stopTypingAudio();
                setAuthorizationPuzzleOpen(false);
              }}
            >
              Close
            </button>
          </form>

          {authorizationFeedback && (
            <p role="status">{authorizationFeedback}</p>
          )}
        </div>
      )}

      <footer className="status-bar">
        <span>POWER: {powerRestored ? "RESTORED" : "UNSTABLE"}</span>
        <span>
          PUZZLES: {(keycardAcquired ? 1 : 0) + (fuseAcquired ? 1 : 0) + (exitAuthorized ? 1 : 0)} / 3
        </span>
      </footer>

      {gameStarted && roomTransitionActive && (
        <div
          role="status"
          aria-live="polite"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1000,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "18px",
            color: "#dbe4dd",
            background: "#000",
            fontFamily: '"Courier New", monospace',
            letterSpacing: "0.16em",
            textAlign: "center",
            pointerEvents: "auto"
          }}
        >
          <div style={{ color: "#9baa9f", fontSize: "13px" }}>
            SUBLEVEL 13 // TRANSIT
          </div>
          <div style={{ fontSize: "clamp(16px, 3vw, 24px)" }}>
            ENTERING {loadingTitle.toUpperCase()}...
          </div>
          <div style={{ color: "#9baa9f", fontSize: "12px" }}>
            LOADING AREA
          </div>
          <div
            aria-hidden="true"
            style={{
              width: "min(280px, 60vw)",
              height: "2px",
              marginTop: "8px",
              background: "#a52323"
            }}
          />
        </div>
      )}
    </main>
  );
}

export default App;