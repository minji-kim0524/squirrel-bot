import playdl from "play-dl";
import { createAudioResource } from "@discordjs/voice";
import { queue } from "./index.js";

const play = async (guildId) => {
  const url = queue[guildId].playlist[0].url;
  const player = queue[guildId].player;
  try {
    const stream = playdl(url, {
      filter: "audioonly",
      quality: "highestaudio",
      highWaterMark: 1 << 25,
    });
    const resource = createAudioResource(stream);
    player.play(resource);
  } catch (error) {
    console.error(`[play error] ${error.message}`);
    getNextResource(guildId);
  }
};

const getNextResource = async (guildId) => {
  if (queue[guildId]) {
    queue[guildId].playlist.shift();
    if (queue[guildId].playlist.length == 0) {
      delete queue[guildId];
    } else {
      play(guildId);
    }
  }
};

module.exports = { play, getNextResource };
