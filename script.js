// ---- CONTRACT INFO ----
const contractAddress = "0xA470b799718a4F6ddBf3D739f6BCc0ecaf8Df1D7";

const abi = [
	{
		"inputs": [
			{
				"internalType": "enum RockPaperScissors.Choice",
				"name": "_playerChoice",
				"type": "uint8"
			}
		],
		"name": "play",
		"outputs": [
			{
				"internalType": "enum RockPaperScissors.Result",
				"name": "",
				"type": "uint8"
			}
		],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"name": "games",
		"outputs": [
			{
				"internalType": "address",
				"name": "player",
				"type": "address"
			},
			{
				"internalType": "enum RockPaperScissors.Choice",
				"name": "playerChoice",
				"type": "uint8"
			},
			{
				"internalType": "enum RockPaperScissors.Choice",
				"name": "computerChoice",
				"type": "uint8"
			},
			{
				"internalType": "enum RockPaperScissors.Result",
				"name": "result",
				"type": "uint8"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "uint256",
				"name": "index",
				"type": "uint256"
			}
		],
		"name": "getGame",
		"outputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			},
			{
				"internalType": "enum RockPaperScissors.Choice",
				"name": "",
				"type": "uint8"
			},
			{
				"internalType": "enum RockPaperScissors.Choice",
				"name": "",
				"type": "uint8"
			},
			{
				"internalType": "enum RockPaperScissors.Result",
				"name": "",
				"type": "uint8"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "getGamesCount",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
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

    const tx = await contract.play(choice);
    await tx.wait();

    resultText.innerText = "Game played! Waiting for results...";

    // загрузить последнюю игру
    await loadHistory();
}


// ---- LOAD HISTORY ----
async function loadHistory() {
    const historyBox = document.getElementById("history");
    historyBox.innerHTML = "";

    const count = await contract.getGamesCount();

    for (let i = 0; i < count; i++) {
        const game = await contract.getGame(i);

        const player = game[0];
        const playerChoice = game[1];
        const compChoice = game[2];
        const result = game[3];

        historyBox.innerHTML += `
            <p>
                <strong>Game ${i}:</strong><br>
                Player: ${player} <br>
                Your choice: ${convertChoice(playerChoice)} <br>
                Computer: ${convertChoice(compChoice)} <br>
                Result: ${convertResult(result)}
            </p>
            <hr>
        `;
    }
}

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
