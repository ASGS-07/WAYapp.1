document.addEventListener('DOMContentLoaded', function() {
    const totalQuestions = 10;

    // Attach listeners
    document.getElementById('submitBtn').addEventListener('click', checkScore);
    document.getElementById('retakeBtn').addEventListener('click', retakeQuiz);

    // Track answered questions for progress dots
    document.querySelectorAll('input[type="radio"]').forEach(radio => {
        radio.addEventListener('change', updateProgressDots);
    });

    // Load persisted stats on page load
    loadStats();

    function updateProgressDots() {
        for (let i = 1; i <= totalQuestions; i++) {
            const answered = document.querySelector('input[name="q' + i + '"]:checked');
            const dot = document.querySelector('.quiz-progress-dot[data-q="' + i + '"]');
            if (answered) {
                dot.classList.add('answered');
            } else {
                dot.classList.remove('answered');
            }
        }
    }

    function checkScore() {
        let score = 0;
        let unanswered = [];

        // Validate and calculate
        for (let i = 1; i <= totalQuestions; i++) {
            const selected = document.querySelector('input[name="q' + i + '"]:checked');
            if (!selected) {
                unanswered.push(i);
            } else {
                score += Number(selected.value);
            }
        }

        const resultEl = document.getElementById('result');

        if (unanswered.length > 0) {
            resultEl.className = 'show error';
            resultEl.innerText = 'Please answer question(s): ' + unanswered.join(', ');
            resultEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }

        let percent = Math.round((score / totalQuestions) * 100);

        // Show per-question feedback
        for (let i = 1; i <= totalQuestions; i++) {
            const box = document.querySelector('.quiz-box[data-question="' + i + '"]');
            const selected = document.querySelector('input[name="q' + i + '"]:checked');
            const isCorrect = selected.value === '1';

            // Reset classes
            box.classList.remove('correct', 'incorrect');
            box.querySelectorAll('.quiz-option').forEach(opt => {
                opt.classList.remove('correct-answer', 'wrong-answer');
            });

            if (isCorrect) {
                box.classList.add('correct');
            } else {
                box.classList.add('incorrect');
                selected.closest('.quiz-option').classList.add('wrong-answer');
            }

            // Highlight the correct option
            const correctInput = box.querySelector('input[value="1"]');
            if (correctInput) {
                correctInput.closest('.quiz-option').classList.add('correct-answer');
            }
        }

        // Result message
        let resultClass = 'error';
        let resultMsg = 'You scored ' + percent + '%. Keep practicing!';
        if (percent >= 80) {
            resultClass = 'success';
            resultMsg = 'Excellent! You scored ' + percent + '%!';
        } else if (percent >= 50) {
            resultClass = 'warning';
            resultMsg = 'Good job! You scored ' + percent + '%.';
        }

        resultEl.className = 'show ' + resultClass;
        resultEl.innerText = resultMsg;

        // Update dashboard
        const progressBar = document.getElementById('progressFill');
        const progressText = document.getElementById('progressText');
        const lastScore = document.getElementById('lastScore');

        progressBar.style.width = percent + '%';
        progressText.innerText = percent + '%';
        lastScore.innerText = percent + '%';

        if (percent >= 80) progressBar.style.background = '#4caf50';
        else if (percent >= 50) progressBar.style.background = '#ff9800';
        else progressBar.style.background = '#f44336';

        // Save stats
        saveStats(percent);

        // Toggle buttons
        document.getElementById('submitBtn').style.display = 'none';
        document.getElementById('retakeBtn').style.display = 'inline-block';

        // Smooth scroll to result
        resultEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    function retakeQuiz() {
        // Clear selections
        document.querySelectorAll('input[type="radio"]').forEach(radio => {
            radio.checked = false;
        });

        // Clear feedback classes
        document.querySelectorAll('.quiz-box').forEach(box => {
            box.classList.remove('correct', 'incorrect');
        });
        document.querySelectorAll('.quiz-option').forEach(opt => {
            opt.classList.remove('correct-answer', 'wrong-answer');
        });

        // Reset progress dots
        document.querySelectorAll('.quiz-progress-dot').forEach(dot => {
            dot.classList.remove('answered');
        });

        // Hide result
        const resultEl = document.getElementById('result');
        resultEl.className = '';
        resultEl.innerText = '';

        // Toggle buttons
        document.getElementById('submitBtn').style.display = 'inline-block';
        document.getElementById('retakeBtn').style.display = 'none';

        // Scroll to top of quiz
        document.getElementById('quiz').scrollIntoView({ behavior: 'smooth' });
    }

    function saveStats(percent) {
        const last = percent;
        const highest = Math.max(percent, Number(localStorage.getItem('learningHighest') || 0));
        const attempts = Number(localStorage.getItem('learningAttempts') || 0) + 1;

        localStorage.setItem('learningLast', last);
        localStorage.setItem('learningHighest', highest);
        localStorage.setItem('learningAttempts', attempts);

        document.getElementById('highestScore').innerText = highest + '%';
        document.getElementById('totalAttempts').innerText = attempts;
    }

    function loadStats() {
        const last = Number(localStorage.getItem('learningLast') || 0);
        const highest = Number(localStorage.getItem('learningHighest') || 0);
        const attempts = Number(localStorage.getItem('learningAttempts') || 0);

        document.getElementById('lastScore').innerText = (last || 0) + '%';
        document.getElementById('highestScore').innerText = (highest || 0) + '%';
        document.getElementById('totalAttempts').innerText = attempts || 0;

        const progressBar = document.getElementById('progressFill');
        const progressText = document.getElementById('progressText');
        progressBar.style.width = (last || 0) + '%';
        progressText.innerText = (last || 0) + '%';

        if (last >= 80) progressBar.style.background = '#4caf50';
        else if (last >= 50) progressBar.style.background = '#ff9800';
        else progressBar.style.background = '#f44336';
    }
});

