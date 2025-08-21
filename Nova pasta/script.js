document.addEventListener('DOMContentLoaded', () => {

    // --- DOM Elements ---
    const playerHealthText = document.getElementById('player-health-text');
    const monsterHealthText = document.getElementById('monster-health-text');
    const playerHealthBar = document.getElementById('player-health-bar');
    const monsterHealthBar = document.getElementById('monster-health-bar');
    const playerAbilitiesContainer = document.getElementById('player-abilities');
    const combatLog = document.getElementById('combat-log');
    const gameOverModal = document.getElementById('game-over-modal');
    const gameOverTitle = document.getElementById('game-over-title');
    const gameOverMessage = document.getElementById('game-over-message');
    const restartGameBtn = document.getElementById('restart-game-btn');
    const playerHealthEl = document.getElementById('player-name');
    const monsterNameEl = document.getElementById('monster-name');

    // --- Game State Variables ---
    let gameEnded = false;
    let currentTurn = 'player'; // 'player' or 'monster'
    let playerBase;
    let monsterBase;

    // --- Game Data (Characters and abilities) ---
    const characters = {
        'player': {
            name: 'Herói',
            currentHp: 100,
            maxHp: 100,
            defense: 10,
            abilities: [
                {
                    name: 'Ataque Rápido',
                    description: 'Causa 20 de dano.',
                    damage: 20,
                    effect: null
                },
                {
                    name: 'Defesa Sólida',
                    description: 'Aumenta sua defesa por 2 turnos.',
                    damage: 0,
                    effect: 'defense_boost'
                },
                {
                    name: 'Espadada',
                    description: 'Um golpe forte que causa 25 de dano.',
                    damage: 25,
                    effect: null
                }
            ],
            effects: {
                defense_boost: 0,
                weaken_player: 0
            }
        },
        'monster': {
            name: 'Monstro',
            currentHp: 100,
            maxHp: 100,
            defense: 5,
            abilities: [
                {
                    name: 'Ataque de Garra',
                    description: 'Causa 15 de dano.',
                    damage: 15,
                    effect: null
                },
                {
                    name: 'Rugido Amedrontador',
                    description: 'Enfraquece a defesa do jogador.',
                    damage: 0,
                    effect: 'weaken_player'
                }
            ]
        }
    };

    // --- Game Functions ---

    /**
     * Initializes the game state and UI.
     */
    function initializeGame() {
        gameEnded = false;
        currentTurn = 'player';
        // Cria uma cópia limpa e inicializa os personagens
        playerBase = JSON.parse(JSON.stringify(characters.player));
        monsterBase = JSON.parse(JSON.stringify(characters.monster));

        combatLog.innerHTML = '';
        gameOverModal.style.display = 'none';

        updateUI();
        addLogMessage('A batalha começou!', 'game-event');
        generatePlayerAbilities();
    }

    /**
     * Updates the UI elements based on the current game state.
     */
    function updateUI() {
        // Update health text
        playerHealthText.textContent = `${playerBase.currentHp}/${playerBase.maxHp} HP`;
        monsterHealthText.textContent = `${monsterBase.currentHp}/${monsterBase.maxHp} HP`;
        
        // Update health bars
        playerHealthBar.style.width = `${(playerBase.currentHp / playerBase.maxHp) * 100}%`;
        monsterHealthBar.style.width = `${(monsterBase.currentHp / monsterBase.maxHp) * 100}%`;

        // Update health bar color based on HP percentage
        playerHealthBar.style.backgroundColor = getHealthColor(playerBase.currentHp, playerBase.maxHp);
        monsterHealthBar.style.backgroundColor = getHealthColor(monsterBase.currentHp, monsterBase.maxHp);
    }

    /**
     * Gets a color for the health bar based on percentage.
     * @param {number} currentHp - Current health points.
     * @param {number} maxHp - Maximum health points.
     * @returns {string} CSS color string.
     */
    function getHealthColor(currentHp, maxHp) {
        const percentage = (currentHp / maxHp) * 100;
        if (percentage > 50) return '#2ecc71'; // Green
        if (percentage > 20) return '#f1c40f'; // Yellow
        return '#e74c3c'; // Red
    }

    /**
     * Adds a message to the combat log.
     * @param {string} message - The message to add.
     * @param {string} type - 'player-turn', 'monster-turn', 'game-event'.
     */
    function addLogMessage(message, type) {
        const logEntry = document.createElement('p');
        logEntry.classList.add('log-message', type);
        logEntry.textContent = message;
        combatLog.appendChild(logEntry);
        combatLog.scrollTop = combatLog.scrollHeight; // Scroll to bottom
    }

    /**
     * Enables or disables player ability buttons.
     * @param {boolean} enable - True to enable, false to disable.
     */
    function enablePlayerAbilities(enable) {
        playerAbilitiesContainer.querySelectorAll('.ability-button').forEach(button => {
            button.disabled = !enable;
        });
    }

    /**
     * Checks if the game has ended (player or monster HP <= 0).
     * @returns {boolean} True if the game has ended, false otherwise.
     */
    function checkGameEnd() {
        if (playerBase.currentHp <= 0) {
            playerBase.currentHp = 0; // Cap at 0
            updateUI();
            endGame('Derrota!', 'Você foi derrotado pelo monstro!');
            return true;
        }

        if (monsterBase.currentHp <= 0) {
            monsterBase.currentHp = 0; // Cap at 0
            updateUI();
            endGame('Vitória!', 'Você derrotou o monstro!');
            return true;
        }
        return false;
    }

    /**
     * Ends the game and displays the game over modal.
     * @param {string} title - The title for the game over modal.
     * @param {string} message - The message for the game over modal.
     */
    function endGame(title, message) {
        gameEnded = true;
        enablePlayerAbilities(false); // Disable all buttons
        gameOverTitle.textContent = title;
        gameOverMessage.textContent = message;
        gameOverModal.style.display = 'flex'; // Show modal
    }

    // --- Combat Logic ---

    /**
     * Handles player's attack.
     * @param {Object} ability - The ability object used by the player.
     */
    async function playerAttack(ability) {
        if (currentTurn !== 'player' || gameEnded) return;

        enablePlayerAbilities(false); // Disable buttons during turn

        addLogMessage(`${playerBase.name} usou ${ability.name}.`, 'player-turn');

        let damageDealt = ability.damage;
        let actualDamage = Math.max(0, damageDealt - monsterBase.defense); // Damage reduction by monster's defense

        if (ability.effect === 'defense_boost') {
            playerBase.effects.defense_boost = 2; // Boost for 2 turns (current + next)
            addLogMessage(`${playerBase.name} aumentou sua defesa!`, 'player-turn');
            actualDamage = 0; // No damage from this ability
        } else {
            monsterBase.currentHp -= actualDamage;
            addLogMessage(`${playerBase.name} causou ${actualDamage} de dano.`, 'player-turn');
        }

        updateUI();

        if (checkGameEnd()) return;

        // Apply effects after player's turn
        applyEffects();

        // Pass turn to monster after a short delay
        await new Promise(resolve => setTimeout(resolve, 1500));
        currentTurn = 'monster';
        monsterTurn();
    }

    /**
     * Handles monster's attack.
     */
    async function monsterTurn() {
        if (gameEnded) return;

        addLogMessage(`Turno do ${monsterBase.name}.`, 'monster-turn');

        await new Promise(resolve => setTimeout(resolve, 1000));

        // Monster chooses a random ability
        const randomAbility = monsterBase.abilities[Math.floor(Math.random() * monsterBase.abilities.length)];
        addLogMessage(`${monsterBase.name} usou ${randomAbility.name}.`, 'monster-turn');

        let damageDealt = randomAbility.damage;
        let actualDamage = Math.max(0, damageDealt - playerBase.defense); // Damage reduction by player's defense

        if (playerBase.effects.defense_boost > 0) {
            // Reduce damage if player has defense boost
            const boostedDamage = Math.floor(actualDamage * 0.5); // Example: 50% less damage
            addLogMessage(`${playerBase.name} defendeu parte do ataque! (-${actualDamage - boostedDamage} de dano)`, 'player-turn');
            actualDamage = boostedDamage;
        }

        if (randomAbility.effect === 'weaken_player') {
            playerBase.effects.weaken_player = 2; // Weaken for 2 turns
            addLogMessage(`${monsterBase.name} enfraqueceu o ${playerBase.name}!`, 'monster-turn');
            actualDamage = 0; // No damage from this ability
        } else {
            // Normal monster attack
            playerBase.currentHp -= actualDamage;
            addLogMessage(`${monsterBase.name} causou ${actualDamage} de dano.`, 'monster-turn');
        }

        updateUI();

        if (checkGameEnd()) return;

        // Apply effects after monster's turn
        applyEffects();

        // Pass turn back to player after a short delay
        await new Promise(resolve => setTimeout(resolve, 1500));
        currentTurn = 'player';
        enablePlayerAbilities(true); // Re-enable player buttons
    }

    /**
     * Applies and manages ongoing effects for both player and monster.
     */
    function applyEffects() {
        // Player effects
        if (playerBase.effects.defense_boost > 0) {
            playerBase.effects.defense_boost--;
            if (playerBase.effects.defense_boost === 0) {
                addLogMessage(`${playerBase.name}'s defesa voltou ao normal.`, 'game-event');
            }
        }
        if (playerBase.effects.weaken_player > 0) {
            playerBase.effects.weaken_player--;
            if (playerBase.effects.weaken_player === 0) {
                addLogMessage(`${playerBase.name} não está mais enfraquecido.`, 'game-event');
            }
        }

        // Monster effects (if any would be here)
    }

    // --- Event Listeners ---

    /**
     * Generate player ability buttons dynamically.
     */
    function generatePlayerAbilities() {
        playerAbilitiesContainer.innerHTML = ''; // Clear previous buttons
        playerBase.abilities.forEach(ability => {
            const button = document.createElement('button');
            button.classList.add('ability-button');
            button.textContent = ability.name;
            button.title = ability.description; // Add description as tooltip
            button.addEventListener('click', () => playerAttack(ability));
            playerAbilitiesContainer.appendChild(button);
        });
    }

    restartGameBtn.addEventListener('click', initializeGame);

    // --- Initialization ---
    initializeGame();
});