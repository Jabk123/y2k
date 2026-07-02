
    const mazeContainer = document.getElementById("maze");
    const avatar = document.getElementById("avatar");
    const btnStart = document.getElementById("btnStart");
    const mathBox = document.getElementById("math-box");
    const questionText = document.getElementById("question-text");
    const userAnswerInput = document.getElementById("user-answer");
    const btnSubmit = document.getElementById("btnSubmit");
    const scoreDisplay = document.getElementById("score");

    // 10x10 Maze Map Layout
    // 0 = Path, 1 = Hard Wall, 2 = Start, 3 = End, 4 = Dynamic Blockade Spot
    const mazeLayout = [
      [2, 0, 1, 0, 0, 0, 1, 0, 0, 0],
      [1, 0, 1, 0, 1, 0, 1, 1, 1, 0],
      [0, 0, 0, 0, 1, 0, 0, 0, 1, 0],
      [0, 1, 1, 1, 1, 1, 1, 0, 1, 0],
      [0, 1, 0, 0, 0, 0, 1, 0, 0, 0],
      [0, 0, 0, 1, 1, 0, 1, 1, 1, 1],
      [1, 1, 0, 1, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 1, 0, 1, 1, 1, 1, 0],
      [0, 1, 1, 1, 0, 1, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 1, 0, 1, 1, 3]
    ];

    // Potential places where a correct answer will build a block to force a detour
    const blockadeSpots = [
      {r: 0, c: 1}, {r: 2, c: 1}, {r: 2, c: 5}, {r: 4, c: 2}, {r: 5, c: 2},
      {r: 5, c: 5}, {r: 6, c: 8}, {r: 7, c: 2}, {r: 8, c: 4}, {r: 9, c: 4}
    ];

    let runnerPos = { r: 0, c: 0 };
    let blockadesBuilt = 0;
    let currentAnswer = 0;
    let gameActive = false;
    let runnerInterval;

    // Generate the HTML Grid cells dynamically
    function createMazeGrid() {
      // Clear old cells except the avatar
      const cells = mazeContainer.querySelectorAll('.cell');
      cells.forEach(c => c.remove());

      for (let r = 0; r < 10; r++) {
        for (let c = 0; c < 10; c++) {
          const cell = document.createElement("div");
          cell.classList.add("cell");
          cell.id = `cell-${r}-${c}`;
          if (mazeLayout[r][c] === 1) cell.classList.add("wall");
          if (mazeLayout[r][c] === 2) cell.classList.add("start-cell");
          if (mazeLayout[r][c] === 3) cell.classList.add("end-cell");
          mazeContainer.appendChild(cell);
        }
      }
    }

    createMazeGrid();

    btnStart.addEventListener("click", () => {
      resetGame();
      gameActive = true;
      btnStart.style.display = "none";
      mathBox.style.display = "block";
      generateProblem();
      
      // The avatar automatically moves every 800ms
      runnerInterval = setInterval(moveRunner, 800);
    });

    btnSubmit.addEventListener("click", checkAnswer);
    userAnswerInput.addEventListener("keypress", (e) => { if (e.key === "Enter") checkAnswer(); });

    function resetGame() {
      blockadesBuilt = 0;
      scoreDisplay.innerText = blockadesBuilt;
      runnerPos = { r: 0, c: 0 };
      updateAvatarStylePosition();
      
      // Reset layout grid arrays back to paths
      blockadeSpots.forEach(spot => {
        if (mazeLayout[spot.r][spot.c] === 4) {
          mazeLayout[spot.r][spot.c] = 0;
        }
      });
      createMazeGrid();
    }

    // Move avatar visually on grid
    function updateAvatarStylePosition() {
      const topPx = (runnerPos.r * 40) + 4;
      const leftPx = (runnerPos.c * 40) + 4;
      
      // Using your exact requested animation structure
      avatar.animate(
        { transform: [`translateY(${topPx}px) translateX(${leftPx}px)`] },
        { duration: 200, fill: "forwards" }
      );
    }

    // AI Pathfinding Movement (BFS) to find the shortest exit route
    function moveRunner() {
      if (!gameActive) return;

      const nextMove = findNextStep(runnerPos.r, runnerPos.c);
      
      if (nextMove) {
        runnerPos = nextMove;
        updateAvatarStylePosition();

        // Check if runner hit the yellow exit cell
        if (mazeLayout[runnerPos.r][runnerPos.c] === 3) {
          clearInterval(runnerInterval);
          alert("Oh no! The avatar found a way out and reached the destination! You lose!");
          endGame();
        }
      }
    }

    // Basic pathfinder looks for the open routes
    function findNextStep(startR, startC) {
      let queue = [[{r: startR, c: startC}]];
      let visited = Array(10).fill(null).map(() => Array(10).fill(false));
      visited[startR][startC] = true;

      while (queue.length > 0) {
        let path = queue.shift();
        let current = path[path.length - 1];

        if (mazeLayout[current.r][current.c] === 3) {
          return path[1]; // Return the very next step along the winning track
        }

        const directions = [{r:-1, c:0}, {r:1, c:0}, {r:0, c:-1}, {r:0, c:1}];
        for (let dir of directions) {
          let newR = current.r + dir.r;
          let newC = current.c + dir.c;

          if (newR >= 0 && newR < 10 && newC >= 0 && newC < 10) {
            if (!visited[newR][newC] && mazeLayout[newR][newC] !== 1 && mazeLayout[newR][newC] !== 4) {
              visited[newR][newC] = true;
              queue.push([...path, {r: newR, c: newC}]);
            }
          }
        }
      }
      return null; // Runner is completely trapped
    }

    function generateProblem() {
      const ops = ['+', '-', '*'];
      const op = ops[Math.floor(Math.random() * ops.length)];
      let num1 = Math.floor(Math.random() * 30) + 1;
      let num2 = Math.floor(Math.random() * 20) + 1;
      let total = 0;

      if (op === '+') total = num1 + num2;
      if (op === '-') {
        if (num1 < num2) { let t = num1; num1 = num2; num2 = t; }
        total = num1 - num2;
      }
      if (op === '*') {
        num1 = Math.floor(Math.random() * 10) + 1;
        num2 = Math.floor(Math.random() * 9) + 1;
        total = num1 * num2;
      }

      const type = Math.floor(Math.random() * 3);
      if (type === 0) {
        questionText.innerHTML = `__ ${op} ${num2} = ${total}`;
        currentAnswer = num1;
      } else if (type === 1) {
        questionText.innerHTML = `${num1} ${op} __ = ${total}`;
        currentAnswer = num2;
      } else {
        questionText.innerHTML = `${num1} ${op} ${num2} = __`;
        currentAnswer = total;
      }
      userAnswerInput.value = "";
      userAnswerInput.focus();
    }

    function checkAnswer() {
      if (!gameActive) return;
      const ans = parseInt(userAnswerInput.value);

      if (ans === currentAnswer) {
        // Place a blockade wall onto the grid map
        if (blockadesBuilt < blockadeSpots.length) {
          let spot = blockadeSpots[blockadesBuilt];
          mazeLayout[spot.r][spot.c] = 4; // Turn path into blockade
          document.getElementById(`cell-${spot.r}-${spot.c}`).classList.add("blockade");
        }

        blockadesBuilt++;
        scoreDisplay.innerText = blockadesBuilt;

        if (blockadesBuilt >= 10) {
          clearInterval(runnerInterval);
          alert("Excellent! You placed 10 blockades and successfully trapped the avatar! You win!");
          endGame();
          return;
        }
        generateProblem();
      } else {
        alert("Wrong! Hurry up before the runner escapes!");
        generateProblem();
      }
    }

    function endGame() {
      gameActive = false;
      clearInterval(runnerInterval);
      btnStart.style.display = "inline-block";
      btnStart.innerText = "Play Again";
      mathBox.style.display = "none";
    }
  