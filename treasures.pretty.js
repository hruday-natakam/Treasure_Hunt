const GRID_SIZE = 10;

const model = {
    grid: [],
    roundsCompleted: 0,
    userScore: 0,
    treasureHunterPlaced: false,
    treasureCounts: {5: 0, 6: 0, 7: 0, 8: 0},
    TREASURE_5: 5,
    TREASURE_6: 6,
    TREASURE_7: 7,
    TREASURE_8: 8,
    OBSTACLE: 'o',
    TREASURE_HUNTER: 'h',
    playStageActive: false,
    performanceIndex: 0,
};

const view = {
    renderGrid(grid) {
        const gridContainer = document.getElementById('grid-container'); //document.getElementById -retrieves an element from the HTML document 
        gridContainer.innerHTML = ''; // Clear previous content
        for (let i = 0; i < GRID_SIZE; i++) {
            const row = document.createElement('tr'); // Create a table row
            for (let j = 0; j < GRID_SIZE; j++) {
                const cell = document.createElement('td'); // Create a table cell
                const cellContent = grid[i][j] ? `<img src="${TREASURE_ICONS[grid[i][j]]}" alt="treasure">` : '';
                cell.innerHTML = cellContent; // Use innerHTML to render images
                row.appendChild(cell); // Append cell to row
            }
            gridContainer.appendChild(row); // Append row to table
        }
        // Displaying status information
        this.displayStatusInformation();
    },
    displayStatusInformation() {
        const statusInfo = document.getElementById('status-info');
        statusInfo.innerHTML = `
            <div class="left-info">
                <p>DIAMONDS LEFT : ${model.treasureCounts[5]}</p>
                <p>COINS LEFT    : ${model.treasureCounts[6]}</p>
                <p>CRYSTALS LEFT : ${model.treasureCounts[7]}</p>
                <p>CHEST LEFT    : ${model.treasureCounts[8]}</p>
            </div>
            <div class="right-info">
                <p>ROUNDS COMPLETED : ${model.roundsCompleted}</p>
                <p>SCORE            : ${model.userScore}</p>
                <p>PERFORMANCE INDEX: ${model.performanceIndex}</p>
            </div>
        `;
    },
    displayMessage(message, duration = 3000) {
        const alertContainer = document.createElement('div');
        alertContainer.className = 'alert-container';
    
        const alertBox = document.createElement('div');
        alertBox.className = 'alert';
        alertBox.textContent = message;
    
        alertContainer.appendChild(alertBox);
        document.body.appendChild(alertContainer);
    
        // Removing the alert message after some time
        setTimeout(() => {
            document.body.removeChild(alertContainer);
        }, duration);
    },
};

const controller = {
    setupListeners() {
        const gridContainer = document.getElementById('grid-container');
        gridContainer.addEventListener('click', event => { // addEventListener- attaches an event listener to the element
            if (!model.treasureHunterPlaced && !model.playStageActive) {
                const target = event.target;
                if (target.tagName === 'TD') {
                    const row = target.parentNode.rowIndex;
                    const col = target.cellIndex;
                    this.placeObject(row, col);
                }
            }
        });
        document.getElementById('end-setup-btn').addEventListener('click', () => {
            if (!model.treasureHunterPlaced) {
                view.displayMessage("You must place the Hunter.");
                return;
            }
            this.endSetupStage();
        });
        document.getElementById('end-play-btn').addEventListener('click', () => {
            this.endPlayStage();
        });
    },

    placeObject(row, col) {
        let object;
        if (!model.treasureHunterPlaced) {
            if (row >= 0 && row < GRID_SIZE && col >= 0 && col < GRID_SIZE) {
                if (!model.grid[row][col]) {
                    const object = prompt("Enter (5-8) for treasure, 'o' for obstacle, 'h' for treasure hunter, or 'End setup' to finish setup):"); //prompt- prompts the user for input
                    if (object === 'done') {
                        if (!model.treasureHunterPlaced) {
                            view.displayMessage("You must place the Hunter.");
                            return;
                        }
                        this.endSetupStage();
                    } else if (!isNaN(object) && object >= model.TREASURE_5 && object <= model.TREASURE_8) {
                        model.grid[row][col] = parseInt(object);
                        // Update treasure count
                        model.treasureCounts[parseInt(object)]++;
                    } else if (object === model.OBSTACLE || object === model.TREASURE_HUNTER) {
                        if (object === model.TREASURE_HUNTER) {
                            if (model.treasureHunterPlaced) {
                                view.displayMessage("Treasure hunter already placed.");
                                return;
                            }
                            model.treasureHunterPlaced = true;
                        }
                        model.grid[row][col] = object;
                        if (object === model.TREASURE_HUNTER) {
                            model.treasureCounts[model.TREASURE_HUNTER]++;
                        }
                    } else {
                        view.displayMessage("Invalid Treasure.Enter correctly");
                        return;
                    }
                    view.renderGrid(model.grid);
                }
            }
        }
    },

    endSetupStage() {
        view.displayMessage("Setup ended. Play Now.");
        model.playStageActive = true;
        document.getElementById('end-setup-btn').disabled = true;
    },

    moveTreasureHunter(direction) {
        // To find current position
        for (let i = 0; i < GRID_SIZE; i++) {
            for (let j = 0; j < GRID_SIZE; j++) {
                if (model.grid[i][j] === model.TREASURE_HUNTER) {
                    currentRow = i;
                    currentCol = j;
                    break;
                }
            }
        }
    
        // Calculate the new position based on the direction
        let newRow = currentRow, newCol = currentCol;
        switch (direction) {
            case 'left':
                newCol -= 1;
                break;
            case 'right':
                newCol += 1;
                break;
            case 'up':
                newRow -= 1;
                break;
            case 'down':
                newRow += 1;
                break;
        }
    
        // Checking if the new position is within the grid boundaries, contains treasure or obstacle
        if (newRow >= 0 && newRow < GRID_SIZE && newCol >= 0 && newCol < GRID_SIZE) {
            if (model.grid[newRow][newCol] !== model.OBSTACLE) {
                const object = model.grid[newRow][newCol];
                if (!isNaN(object) && typeof object === 'number') {
                    model.userScore += parseInt(object);
                    model.treasureCounts[parseInt(object)]--;
                    model.grid[newRow][newCol] = null;
                    this.placeRandomObstacle();
                    view.displayStatusInformation();
                }

                // Update the model.grid and view.renderGrid, Clear current position,Update new position
                model.grid[currentRow][currentCol] = null;
                model.grid[newRow][newCol] = model.TREASURE_HUNTER;
                view.renderGrid(model.grid);
            } else {
                view.displayMessage("Monster. Cannot move");
            }
        } else {
            view.displayMessage("IMPOSSIBLE TO ESCAPE.");
        }
        // Increment rounds completed
        model.roundsCompleted++;

        // Checking if there are no treasures left and unable to move
        const treasuresLeft = Object.values(model.treasureCounts).some(count => count > 0);
        if (!treasuresLeft) {
            this.endPlayStage();
            return;
        }
        if (model.roundsCompleted === (GRID_SIZE * GRID_SIZE)) {
            this.endPlayStage();
            return;
        }    
        
    },

    placeRandomObstacle() {
        let emptyCells = []; // Array to store coordinates of empty cells

        // Finding all empty cells
        for (let i = 0; i < GRID_SIZE; i++) {
            for (let j = 0; j < GRID_SIZE; j++) {
                if (!model.grid[i][j]) {
                    emptyCells.push({ row: i, col: j });
                }
            }
        }

        // randomly place an obstacle
        if (emptyCells.length > 0) {
            const randomIndex = Math.floor(Math.random() * emptyCells.length); // Math.floor -returns the largest integer less than or equal to a given number, Math.random -returns a floating-point, pseudo-random number.
            const { row, col } = emptyCells[randomIndex];
            model.grid[row][col] = model.OBSTACLE;
        }
    },

    endPlayStage() {
        view.displayMessage("GAME OVER .Check your score.");
        model.playStageActive = false;
    
        // Increment rounds completed
        model.roundsCompleted++;
    
        // Calculate performance index
        if (model.roundsCompleted > 0) {
            model.performanceIndex = parseFloat((model.userScore / model.roundsCompleted).toFixed(2));
        } else {
            model.performanceIndex = 0;
        }
    
        view.displayStatusInformation();
        document.getElementById('end-play-btn').disabled = true;
    }
    
};

const TREASURE_ICONS = {
    5: 'dia.png',
    6: 'coin.png',
    7: 'crystals.png',
    8: 'chest.png',
    'o': 'monster.png',
    'h': 'hunter.png',
};

document.addEventListener('keydown', event => {
    if (model.playStageActive && model.treasureHunterPlaced) {
        switch (event.key) {
            case 'a':
                controller.moveTreasureHunter('left');
                break;
            case 'd':
                controller.moveTreasureHunter('right');
                break;
            case 'w':
                controller.moveTreasureHunter('up');
                break;
            case 's':
                controller.moveTreasureHunter('down');
                break;
        }
    }
});

const gameLogic = {
    init() {
        model.grid = this.createEmptyGrid(GRID_SIZE);
        view.renderGrid(model.grid);
        controller.setupListeners();
    },

    createEmptyGrid(size) {
        const grid = [];
        for (let i = 0; i < size; i++) {
            grid.push(Array(size).fill(null));
        }
        return grid;
    },
};

gameLogic.init();
