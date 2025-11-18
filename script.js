// ---- CONTRACT INFO ----
const contractAddress = "0xdBcaA1737e9EB65240F3B84b0a88E4f4Ca454878";

const abi = [
    {
        "inputs": [{"internalType":"enum RockPaperScissors.Choice","name":"_playerChoice","type":"uint8"}],
        "name":"play",
        "outputs":[{"internalType":"enum RockPaperScissors.Result","name":"","type":"uint8"}],
        "stateMutability":"nonpayable",
        "type":"function"
    },
    {
        "inputs":[],
        "name":"getMyGames",
        "outputs":[
            {
                "components":[
                    {"internalType":"address","name":"player","type":"address"},
                    {"internalType":"enum RockPaperScissors.Choice","name":"playerChoice","type":"uint8"},
                    {"internalType":"enum RockPaperScissors.Choice","name":"computerChoice","type":"uint8"},
                    {"internalType":"enum RockPaperScissors.Result","name":"result","type":"uint8"}
                ],
                "internalType":"struct RockPaperScissors.Game[]",
                "name":"",
                "type":"tuple[]"
            }
        ],
        "stateMutability":"view",
        "type":"function"
    }
];

// ---- CONNECT TO METAMASK ----
let provider;
let signer;
let contract;

async function connect() {
    if (window.ethereum) {
        provider = new ethers.providers.Web3Provider(window.ethereum);
        await provider.send("eth_requestAccounts", []);
        signer = provider.getSigner();
        contract = new ethers.Contract(contractAddress, abi, signer);
        console.log("Connected to:", await signer.getAddress());
    } else {
        alert("MetaMask not detected! Please install it.");
    }
}

connect();

// ---- PLAY FUNCTION ----
async function play(choice) {
    const resultText = document.getElementById("gameResult");
    resultText.innerText = "Connecting to MetaMask...";

    try {
        const tx = await contract.play(choice);
        await tx.wait();
        resultText.innerText = "Game played! Loading your history...";
        await loadHistory();
    } catch (err) {
        console.error(err);
        resultText.innerText = "Error playing game!";
    }
}

// ---- LOAD HISTORY ----
async function loadHistory() {
    const historyBox = document.getElementById("history");
    historyBox.innerHTML = "";

    try {
        const myGames = await contract.getMyGames();

        if (myGames.length === 0) {
            historyBox.innerHTML = "<p>No games played yet!</p>";
            return;
        }

        myGames.forEach((game, i) => {
            historyBox.innerHTML += `
                <div class="history-entry">
                    <strong>Game ${i + 1}:</strong><br>
                    Your choice: ${convertChoice(game.playerChoice)} <br>
                    Computer: ${convertChoice(game.computerChoice)} <br>
                    Result: ${convertResult(game.result)}
                </div>
            `;
        });
    } catch (err) {
        console.error(err);
        historyBox.innerHTML = "<p>Error loading history!</p>";
    }
}

// ---- HELPER FUNCTIONS ----
function convertChoice(n) {
    if (n == 0) return "🪨 Rock";
    if (n == 1) return "📄 Paper";
    return "✂️ Scissors";
}

function convertResult(r) {
    if (r == 0) return "Draw";
    if (r == 1) return "You WIN 🎉";
    return "Computer wins 😭";
}
