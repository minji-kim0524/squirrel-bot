// 1. 주요 클래스 가져오기
// const { Client, Events, GatewayIntentBits } = require("discord.js");
// const { token } = require("./config.json");

// 2. 클라이언트 객체 생성 (Guilds관련, 메시지관련 인텐트 추가)
// const client = new Client({
//   intents: [
//     GatewayIntentBits.Guilds,
//     GatewayIntentBits.GuildMessages,
//     GatewayIntentBits.MessageContent,
//   ],
// });

// 3. 봇이 준비됐을때 한번만(once) 표시할 메시지
// client.once(Events.ClientReady, (readyClient) => {
//   console.log(`Ready! Logged in as ${readyClient.user.tag}`);
// });

// 4. 누군가 ping을 작성하면 pong으로 답장한다.
// client.on("messageCreate", (message) => {
//   if (message.content == "ping") {
//     message.reply("pong");
//   }
// });

// 5. 시크릿키(토큰)을 통해 봇 로그인 실행
// client.login(token);

const { Client, Collection, GatewayIntentBits, Routes } = require("discord.js");
const { REST } = require("@discordjs/rest");
const fs = require("fs");
const path = require("path");
const queue = new Map();
const log = new Map();
require("dotenv").config();

const token = process.env.DISCORD_TOKEN;
const clientId = process.env.CLIENT_ID;
const guildId = process.env.GUILD_ID;

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

const rest = new REST({ version: "10" }).setToken(token);

module.exports = { queue, log };

// Add Commands
const commands = [];
client.commands = new Collection();
const commandsPath = path.join(__dirname, "commands");
const commandFiles = fs
  .readdirSync(commandsPath)
  .filter((file) => file.endsWith(".js"));

for (const file of commandFiles) {
  const filePath = path.join(commandsPath, file);
  const command = require(filePath);
  client.commands.set(command.data.name, command);
  commands.push(command.data.toJSON());
}

rest
  .put(Routes.applicationGuildCommands(clientId, guildId), { body: commands })
  .then(() => console.log("Successfully registered application commands."))
  .catch(console.error);

client.on("messageCreate", (message) => {
  if (message.author.bot) return false;

  if (!log[message.channelId]) {
    log[message.channelId] = [];
  }
  log[message.channelId].push({
    author: message.author.username,
    content: message.content,
  });
});

client.on("interactionCreate", async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  const command = client.commands.get(interaction.commandName);

  if (!command) return;

  try {
    await command.execute(interaction);
  } catch (error) {
    console.error(error);
    await interaction.reply({
      content: "There was an error while executing this command!",
      ephemeral: true,
    });
  }
});

client.login(process.env.DISCORD_TOKEN);
