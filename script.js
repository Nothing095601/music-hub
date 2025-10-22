console.log("🎵 Music.com loaded");

// Global variables
let currentSong = new Audio();
let songs = [];
let currFolder = "";

// Convert seconds → mm:ss
function secondsToMinutesSeconds(seconds) {
  if (isNaN(seconds) || seconds < 0) return "00:00";
  let m = Math.floor(seconds / 60);
  let s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

// Load all songs from a folder (uses info.json)
async function getSongs(folder) {
  currFolder = folder;
  console.log("Fetching songs from:", folder);

  try {
    let res = await fetch(`songs/${folder}/info.json`);
    let data = await res.json();
    songs = data.songs;

    // Display songs list
    let songUL = document.querySelector(".songlist ul");
    songUL.innerHTML = "";
    songs.forEach(song => {
      songUL.innerHTML += `
        <li>
          <img class="invert" src="music.svg" alt="">
          <div class="info">
            <div>${song}</div>
            <div>${data.title}</div>
          </div>
          <div class="playnow">
            <span>Play Now</span>
            <img class="invert" src="play.svg" alt="">
          </div>
        </li>`;
    });

    // Add click listeners
    Array.from(songUL.children).forEach((li, i) => {
      li.addEventListener("click", () => {
        playMusic(songs[i]);
      });
    });

    return songs;
  } catch (error) {
    console.error(" Could not load songs:", error);
    return [];
  }
}

// Play selected track
function playMusic(track, pause = false) {
  currentSong.src = `songs/${currFolder}/${track}`;
  document.querySelector(".songinfo").textContent = decodeURI(track);
  document.querySelector(".songtime").textContent = "00:00 / 00:00";

  if (!pause) {
    currentSong.play();
    document.getElementById("play").src = "pause.svg";
  }
}

// Display available albums (folders)
async function displayAlbums() {
  const folders = ["ncs", "cs", "1900's Songs", "1950's Song", "A.R. Rahman", "Arjit singh", "English Song", "kk", "Poetry", "Talha Anjum"];

  let container = document.querySelector(".cardcontainer");
  container.innerHTML = "";

  for (let folder of folders) {
    try {
      let res = await fetch(`songs/${folder}/info.json`);
      let data = await res.json();

      container.innerHTML += `
        <div data-folder="${folder}" class="card">
          <div class="play">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none"
              xmlns="http://www.w3.org/2000/svg">
              <path d="M5 20V4L19 12L5 20Z" stroke="#141B34" fill="#000" stroke-width="1.5"
                stroke-linejoin="round" />
            </svg>
          </div>
          <img src="songs/${folder}/cover.jpeg" alt="">
          <h2>${data.title}</h2>
          <p>${data.description}</p>
        </div>`;
    } catch {
      console.warn(`⚠️ Missing info.json for ${folder}`);
    }
  }

  // Add click listener for each card
  Array.from(document.getElementsByClassName("card")).forEach(card => {
    card.addEventListener("click", async e => {
      let folderName = e.currentTarget.dataset.folder;
      songs = await getSongs(folderName);
      if (songs.length > 0) playMusic(songs[0]);
    });
  });
}

// Main function
function main() {
  // Load first playlist by default
  getSongs("ncs").then(() => playMusic(songs[0], true));

  // Display all albums
  displayAlbums();

  // Play/Pause toggle
  let playBtn = document.getElementById("play");
  playBtn.addEventListener("click", () => {
    if (currentSong.paused) {
      currentSong.play();
      playBtn.src = "pause.svg";
    } else {
      currentSong.pause();
      playBtn.src = "play.svg";
    }
  });

  // Update progress & time
  currentSong.addEventListener("timeupdate", () => {
    let cur = currentSong.currentTime;
    let dur = currentSong.duration;
    document.querySelector(".songtime").textContent =
      `${secondsToMinutesSeconds(cur)} / ${secondsToMinutesSeconds(dur)}`;
    document.querySelector(".circle").style.left = `${(cur / dur) * 100}%`;
  });

  // Seekbar click
  document.querySelector(".seekbar").addEventListener("click", e => {
    let percent = (e.offsetX / e.target.clientWidth) * 100;
    document.querySelector(".circle").style.left = percent + "%";
    currentSong.currentTime = (percent / 100) * currentSong.duration;
  });

  // Previous song
  document.getElementById("previous").addEventListener("click", () => {
    let currentFile = decodeURI(currentSong.src.split("/").pop());
    let index = songs.findIndex(s => decodeURI(s) === currentFile);
    if (index > 0) {
      playMusic(songs[index - 1]);
    }
  });

  // Next song
  document.getElementById("next").addEventListener("click", () => {
    let currentFile = decodeURI(currentSong.src.split("/").pop());
    let index = songs.findIndex(s => decodeURI(s) === currentFile);
    if (index < songs.length - 1) {
      playMusic(songs[index + 1]);
    }
  });


  // Volume slider
  document.querySelector(".range input").addEventListener("input", e => {
    currentSong.volume = e.target.value / 100;
  });

  // Volume mute/unmute
  document.querySelector(".volume > img").addEventListener("click", e => {
    if (e.target.src.includes("volume.svg")) {
      e.target.src = e.target.src.replace("volume.svg", "mute.svg");
      currentSong.volume = 0;
    } else {
      e.target.src = e.target.src.replace("mute.svg", "volume.svg");
      currentSong.volume = 0.5;
    }
  });

  // Hamburger menu
  document.querySelector(".hamburger").addEventListener("click", () => {
    document.querySelector(".left").style.left = "0";
  });
  document.querySelector(".close").addEventListener("click", () => {
    document.querySelector(".left").style.left = "-120%";
  });
}

// Run when page is ready
document.addEventListener("DOMContentLoaded", main);
