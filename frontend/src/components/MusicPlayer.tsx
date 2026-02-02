import { useState, useRef, useEffect, useCallback } from "react";
import {
  FaMusic,
  FaPlay,
  FaPause,
  FaVolumeUp,
  FaVolumeMute,
  FaTimes,
  FaYoutube,
  FaPlus,
  FaTrash,
  FaLink,
} from "react-icons/fa";

// Default lofi streams
const DEFAULT_STREAMS = [
  {
    id: "jfKfPfyJRdk",
    name: "Lofi Girl",
    description: "beats to relax/study to",
    isCustom: false,
  },
  {
    id: "4xDzrJKXOOY",
    name: "Synthwave",
    description: "synthwave radio",
    isCustom: false,
  },
  {
    id: "5yx6BWlEVcY",
    name: "Chillhop",
    description: "jazzy & lofi hip hop beats",
    isCustom: false,
  },
];

interface StreamItem {
  id: string;
  name: string;
  description: string;
  isCustom: boolean;
}

// Extract YouTube video ID from URL or return as-is if already an ID
function extractVideoId(input: string): string | null {
  // Already a video ID (11 characters)
  if (/^[a-zA-Z0-9_-]{11}$/.test(input)) {
    return input;
  }

  // YouTube URL patterns
  const patterns = [
    /(?:youtube\.com\/watch\?v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/live\/)([a-zA-Z0-9_-]{11})/,
  ];

  for (const pattern of patterns) {
    const match = input.match(pattern);
    if (match) {
      return match[1];
    }
  }

  return null;
}

// Load custom streams from localStorage
function loadCustomStreams(): StreamItem[] {
  try {
    const saved = localStorage.getItem("pomovisio-custom-streams");
    if (saved) {
      return JSON.parse(saved);
    }
  } catch {
    // Ignore
  }
  return [];
}

// Save custom streams to localStorage
function saveCustomStreams(streams: StreamItem[]) {
  try {
    localStorage.setItem("pomovisio-custom-streams", JSON.stringify(streams));
  } catch {
    // Ignore
  }
}

export function MusicPlayer() {
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(50);
  const [playerReady, setPlayerReady] = useState(false);
  const [playerInitialized, setPlayerInitialized] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [customInput, setCustomInput] = useState("");
  const [customName, setCustomName] = useState("");
  const [inputError, setInputError] = useState("");

  // Combine default and custom streams
  const [customStreams, setCustomStreams] = useState<StreamItem[]>(() =>
    loadCustomStreams(),
  );
  const allStreams = [...DEFAULT_STREAMS, ...customStreams];
  const [currentStream, setCurrentStream] = useState<StreamItem>(allStreams[0]);

  const playerRef = useRef<YTPlayer | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const playerElementId = useRef(`yt-player-${Date.now()}`);

  // Store values in refs to avoid stale closures in player callbacks
  const volumeRef = useRef(volume);

  useEffect(() => {
    volumeRef.current = volume;
  }, [volume]);

  // Load YouTube IFrame API
  useEffect(() => {
    // Check if already loaded
    if (window.YT && window.YT.Player) {
      setPlayerReady(true);
      return;
    }

    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    const firstScriptTag = document.getElementsByTagName("script")[0];
    firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);

    const onReady = () => {
      setPlayerReady(true);
    };

    (
      window as unknown as { onYouTubeIframeAPIReady: () => void }
    ).onYouTubeIframeAPIReady = onReady;

    return () => {
      (
        window as unknown as { onYouTubeIframeAPIReady: undefined }
      ).onYouTubeIframeAPIReady = undefined;
    };
  }, []);

  // Initialize player ONCE when API is ready (not dependent on isOpen)
  const initPlayer = useCallback(() => {
    if (!playerReady || !containerRef.current || playerInitialized) return;

    // Clear container and create fresh element for YouTube
    containerRef.current.innerHTML = "";
    const playerDiv = document.createElement("div");
    playerDiv.id = playerElementId.current;
    containerRef.current.appendChild(playerDiv);

    playerRef.current = new window.YT.Player(playerElementId.current, {
      height: "0",
      width: "0",
      videoId: currentStream.id,
      playerVars: {
        autoplay: 0,
        controls: 0,
        disablekb: 1,
        fs: 0,
        modestbranding: 1,
        rel: 0,
      },
      events: {
        onReady: (event: YTPlayerEvent) => {
          event.target.setVolume(volumeRef.current);
          setPlayerInitialized(true);
        },
        onStateChange: (event: YTOnStateChangeEvent) => {
          // YT.PlayerState.PLAYING = 1, PAUSED = 2
          if (event.data === 1) {
            setIsPlaying(true);
          } else if (event.data === 2 || event.data === 0) {
            setIsPlaying(false);
          }
        },
      },
    });
  }, [playerReady, currentStream.id, playerInitialized]);

  // Initialize player when API is ready
  useEffect(() => {
    if (playerReady && !playerInitialized) {
      const timer = setTimeout(initPlayer, 100);
      return () => clearTimeout(timer);
    }
  }, [playerReady, playerInitialized, initPlayer]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // Ignore
        }
        playerRef.current = null;
      }
    };
  }, []);

  // Handle play/pause
  const togglePlay = () => {
    if (!playerRef.current) return;

    try {
      if (isPlaying) {
        playerRef.current.pauseVideo();
      } else {
        playerRef.current.playVideo();
      }
    } catch {
      // Ignore postMessage errors
    }
  };

  // Handle mute
  const toggleMute = () => {
    if (!playerRef.current) return;

    try {
      if (isMuted) {
        playerRef.current.unMute();
        playerRef.current.setVolume(volume);
      } else {
        playerRef.current.mute();
      }
      setIsMuted(!isMuted);
    } catch {
      // Ignore
    }
  };

  // Handle volume change
  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseInt(e.target.value);
    setVolume(newVolume);
    if (playerRef.current) {
      try {
        playerRef.current.setVolume(newVolume);
        if (newVolume === 0) {
          setIsMuted(true);
        } else if (isMuted) {
          setIsMuted(false);
          playerRef.current.unMute();
        }
      } catch {
        // Ignore
      }
    }
  };

  // Change stream
  const changeStream = (stream: StreamItem) => {
    setCurrentStream(stream);
    if (playerRef.current) {
      try {
        playerRef.current.loadVideoById(stream.id);
        // Auto-play when changing stream
        setTimeout(() => {
          if (playerRef.current) {
            playerRef.current.playVideo();
          }
        }, 500);
      } catch {
        // Ignore
      }
    }
  };

  // Add custom stream
  const handleAddCustom = () => {
    setInputError("");

    const videoId = extractVideoId(customInput.trim());
    if (!videoId) {
      setInputError("Invalid YouTube URL or video ID");
      return;
    }

    // Check if already exists
    if (allStreams.some((s) => s.id === videoId)) {
      setInputError("This video is already in your list");
      return;
    }

    const newStream: StreamItem = {
      id: videoId,
      name: customName.trim() || `Custom ${customStreams.length + 1}`,
      description: "Your custom stream",
      isCustom: true,
    };

    const updated = [...customStreams, newStream];
    setCustomStreams(updated);
    saveCustomStreams(updated);

    setCustomInput("");
    setCustomName("");
    setShowAddModal(false);

    // Auto-select the new stream
    changeStream(newStream);
  };

  // Remove custom stream
  const removeCustomStream = (streamId: string) => {
    const updated = customStreams.filter((s) => s.id !== streamId);
    setCustomStreams(updated);
    saveCustomStreams(updated);

    // If currently playing this stream, switch to first default
    if (currentStream.id === streamId) {
      changeStream(DEFAULT_STREAMS[0]);
    }
  };

  return (
    <>
      {/* Hidden container for YouTube player - ALWAYS mounted */}
      <div ref={containerRef} className="hidden" />

      {/* Floating button when closed */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-linear-to-br from-purple-600 to-pink-600 shadow-lg shadow-purple-500/30 flex items-center justify-center text-white hover:scale-110 transition-transform"
          title="Open Music Player"
        >
          <FaMusic size={20} />
          {isPlaying && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full animate-pulse" />
          )}
        </button>
      )}

      {/* Player Panel */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-80 glass-strong rounded-2xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <FaYoutube className="text-red-500" size={18} />
              <span className="text-sm font-semibold text-white">
                Lofi Radio
              </span>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-white transition-colors"
            >
              <FaTimes size={16} />
            </button>
          </div>

          {/* Current Stream Info */}
          <div className="px-4 py-3 bg-white/5">
            <div className="flex items-center gap-3">
              <div
                className={`w-12 h-12 rounded-lg bg-linear-to-br from-purple-500 to-pink-500 flex items-center justify-center ${isPlaying ? "animate-pulse" : ""}`}
              >
                <FaMusic className="text-white" size={20} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white font-medium truncate">
                  {currentStream.name}
                </p>
                <p className="text-slate-400 text-sm truncate">
                  {currentStream.description}
                </p>
              </div>
              {currentStream.isCustom && (
                <button
                  onClick={() => removeCustomStream(currentStream.id)}
                  className="text-slate-500 hover:text-red-400 transition-colors p-1"
                  title="Remove custom stream"
                >
                  <FaTrash size={12} />
                </button>
              )}
            </div>
          </div>

          {/* Controls */}
          <div className="px-4 py-4">
            <div className="flex items-center justify-center gap-4 mb-4">
              {/* Play/Pause */}
              <button
                onClick={togglePlay}
                className="w-12 h-12 rounded-full bg-linear-to-r from-purple-600 to-pink-600 flex items-center justify-center text-white hover:scale-105 transition-transform shadow-lg"
              >
                {isPlaying ? (
                  <FaPause size={16} />
                ) : (
                  <FaPlay size={16} className="ml-1" />
                )}
              </button>
            </div>

            {/* Volume */}
            <div className="flex items-center gap-3">
              <button
                onClick={toggleMute}
                className="text-slate-400 hover:text-white transition-colors"
              >
                {isMuted || volume === 0 ? (
                  <FaVolumeMute size={16} />
                ) : (
                  <FaVolumeUp size={16} />
                )}
              </button>
              <input
                type="range"
                min="0"
                max="100"
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="flex-1 h-1 bg-white/20 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-purple-500 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-pointer"
              />
              <span className="text-xs text-slate-400 w-8">
                {isMuted ? 0 : volume}%
              </span>
            </div>
          </div>

          {/* Stream Selection */}
          <div className="px-4 pb-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-slate-500">Select Station</p>
              <button
                onClick={() => setShowAddModal(true)}
                className="text-xs text-purple-400 hover:text-purple-300 flex items-center gap-1 transition-colors"
              >
                <FaPlus size={10} />
                Add Custom
              </button>
            </div>

            {/* Stream buttons - scrollable if many */}
            <div className="flex flex-wrap gap-2 max-h-24 overflow-y-auto">
              {allStreams.map((stream) => (
                <button
                  key={stream.id}
                  onClick={() => changeStream(stream)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1 ${
                    currentStream.id === stream.id
                      ? "bg-purple-600 text-white"
                      : "bg-white/5 text-slate-400 hover:bg-white/10"
                  }`}
                >
                  {stream.isCustom && <FaLink size={8} />}
                  {stream.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Add Custom Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="glass-strong w-80 rounded-2xl p-5 mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-semibold flex items-center gap-2">
                <FaYoutube className="text-red-500" />
                Add Custom Stream
              </h3>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setCustomInput("");
                  setCustomName("");
                  setInputError("");
                }}
                className="text-slate-400 hover:text-white"
              >
                <FaTimes size={16} />
              </button>
            </div>

            <div className="space-y-4">
              {/* Name input */}
              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Name (optional)
                </label>
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="My Lofi Mix"
                  className="w-full px-3 py-2 bg-white/10 border border-white/10 rounded-lg text-white text-sm placeholder-slate-500 focus:outline-none focus:border-purple-500"
                />
              </div>

              {/* URL/ID input */}
              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  YouTube URL or Video ID
                </label>
                <input
                  type="text"
                  value={customInput}
                  onChange={(e) => {
                    setCustomInput(e.target.value);
                    setInputError("");
                  }}
                  placeholder="https://youtube.com/watch?v=... or video ID"
                  className="w-full px-3 py-2 bg-white/10 border border-white/10 rounded-lg text-white text-sm placeholder-slate-500 focus:outline-none focus:border-purple-500"
                />
                {inputError && (
                  <p className="text-red-400 text-xs mt-1">{inputError}</p>
                )}
              </div>

              {/* Add button */}
              <button
                onClick={handleAddCustom}
                disabled={!customInput.trim()}
                className="w-full py-2.5 bg-linear-to-r from-purple-600 to-pink-600 rounded-lg text-white font-medium text-sm hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Add Stream
              </button>

              <p className="text-xs text-slate-500 text-center">
                Paste any YouTube video URL or 11-character video ID
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
