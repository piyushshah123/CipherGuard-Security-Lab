document.addEventListener('DOMContentLoaded', () => {
    // ----------------------------------------
    // Tab Switching Navigation
    // ----------------------------------------
    const navItems = document.querySelectorAll('.nav-item');
    const tabContents = document.querySelectorAll('.tab-content');
    const pageTitle = document.getElementById('page-title');
    const pageSubtitle = document.getElementById('page-subtitle');

    const tabMeta = {
        'overview': {
            title: 'Overview Dashboard',
            subtitle: 'Visualizing local threat vectors and defensive methodologies.'
        },
        'password-lab': {
            title: 'Password Entropy Lab',
            subtitle: 'Analyze brute-force resistance mathematically and generate secure tokens.'
        },
        'crypto-lab': {
            title: 'Cryptography Playground',
            subtitle: 'Visualize classic encryption algorithms and cipher stream maps.'
        },
        'scenarios': {
            title: 'Defense Arena',
            subtitle: 'Simulate critical defense scenarios and test tactical decision-making.'
        }
    };

    window.switchTab = function(tabId) {
        // Remove active class from menu items
        navItems.forEach(item => {
            if (item.getAttribute('data-tab') === tabId) {
                item.classList.add('active');
            } else {
                item.classList.remove('active');
            }
        });

        // Toggle active content section
        tabContents.forEach(content => {
            if (content.id === `tab-${tabId}`) {
                content.classList.add('active');
            } else {
                content.classList.remove('active');
            }
        });

        // Update header headers
        if (tabMeta[tabId]) {
            pageTitle.textContent = tabMeta[tabId].title;
            pageSubtitle.textContent = tabMeta[tabId].subtitle;
        }

        // Initialize specific visuals if switching to cipher
        if (tabId === 'crypto-lab') {
            initCaesarWheel();
            updateCaesar();
            updateVigenere();
            // Track cipher explored overview
            exploredCiphers.add('caesar');
            exploredCiphers.add('vigenere');
            updateOverviewStats();
        }
    };

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const tabId = item.getAttribute('data-tab');
            switchTab(tabId);
        });
    });

    // ----------------------------------------
    // State Tracker for Dashboard Overview
    // ----------------------------------------
    let maxPasswordEntropy = 0;
    let exploredCiphers = new Set();
    let completedScenariosCount = 0;
    let currentTotalScore = 0;

    function updateOverviewStats() {
        // Password Overview Card
        const overviewPwd = document.getElementById('overview-pwd-strength');
        if (maxPasswordEntropy === 0) {
            overviewPwd.textContent = 'N/A';
            overviewPwd.className = 'stat-value text-muted';
        } else if (maxPasswordEntropy < 40) {
            overviewPwd.textContent = 'Weak';
            overviewPwd.className = 'stat-value text-red';
        } else if (maxPasswordEntropy < 70) {
            overviewPwd.textContent = 'Medium';
            overviewPwd.className = 'stat-value text-amber';
        } else {
            overviewPwd.textContent = 'Strong';
            overviewPwd.className = 'stat-value text-green';
        }

        // Ciphers Overview Card
        const overviewCiphers = document.getElementById('overview-ciphers-count');
        overviewCiphers.textContent = `${exploredCiphers.size} / 2`;

        // Scenarios Overview Card
        const overviewTraining = document.getElementById('overview-training-score');
        if (completedScenariosCount === 0) {
            overviewTraining.textContent = '0% Score';
        } else {
            const pct = Math.round((currentTotalScore / 3) * 100);
            overviewTraining.textContent = `${pct}% Score`;
        }
        
        // Update scenario dashboard sidebar score radial
        updateScenarioProgressCircle();
    }

    // Add helper class triggers to css style bindings
    const styleEl = document.createElement('style');
    styleEl.innerHTML = `
        .text-red { color: var(--red) !important; }
        .text-amber { color: var(--amber) !important; }
        .text-green { color: var(--green) !important; }
    `;
    document.head.appendChild(styleEl);

    // ----------------------------------------
    // Password Strength & Entropy Engine
    // ----------------------------------------
    const passwordInput = document.getElementById('password-input');
    const btnTogglePwd = document.getElementById('btn-toggle-pwd');
    const strengthLabel = document.getElementById('strength-label');
    const entropyVal = document.getElementById('entropy-val');
    const strengthGaugeBar = document.getElementById('strength-gauge-bar');
    const statLength = document.getElementById('stat-length');
    const statPool = document.getElementById('stat-pool');
    const warningFlagsList = document.getElementById('warning-flags-list');

    // Hardware times text containers
    const timePc = document.getElementById('time-pc');
    const timeGpu = document.getElementById('time-gpu');
    const timeBotnet = document.getElementById('time-botnet');
    const timeSuper = document.getElementById('time-super');

    passwordInput.addEventListener('input', () => {
        analyzePassword(passwordInput.value);
    });

    btnTogglePwd.addEventListener('click', () => {
        if (passwordInput.type === 'text') {
            passwordInput.type = 'password';
            btnTogglePwd.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>`;
        } else {
            passwordInput.type = 'text';
            btnTogglePwd.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" fill="none"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>`;
        }
    });

    function analyzePassword(password) {
        const length = password.length;
        statLength.textContent = length;

        if (length === 0) {
            strengthLabel.textContent = 'CRITICAL (No Input)';
            strengthLabel.style.color = 'var(--red)';
            entropyVal.textContent = '0 Bits of Entropy';
            strengthGaugeBar.style.width = '0%';
            strengthGaugeBar.style.backgroundColor = 'var(--red)';
            statPool.textContent = '0';
            warningFlagsList.innerHTML = '<div class="empty-flag-msg">Enter a password to initiate pattern scanning...</div>';
            
            // Set hardware times to default
            timePc.textContent = 'Instant';
            timeGpu.textContent = 'Instant';
            timeBotnet.textContent = 'Instant';
            timeSuper.textContent = 'Instant';

            maxPasswordEntropy = 0;
            updateOverviewStats();
            return;
        }

        // 1. Calculate Pool Size (N)
        let poolSize = 0;
        let containsLower = false;
        let containsUpper = false;
        let containsNumber = false;
        let containsSymbol = false;

        if (/[a-z]/.test(password)) { poolSize += 26; containsLower = true; }
        if (/[A-Z]/.test(password)) { poolSize += 26; containsUpper = true; }
        if (/[0-9]/.test(password)) { poolSize += 10; containsNumber = true; }
        if (/[~!@#$%^&*()_+={}\[\]|\\:;"'<>,.?/\-]/.test(password)) { poolSize += 33; containsSymbol = true; }
        
        // Add fallback check for other characters (spaces, tabs, emojis)
        const matchedStr = password.replace(/[a-zA-Z0-9~!@#$%^&*()_+={}\[\]|\\:;"'<>,.?/\-]/g, '');
        if (matchedStr.length > 0) {
            poolSize += 15;
        }

        statPool.textContent = poolSize;

        // 2. Shannon Entropy: E = L * log2(N)
        const entropy = length * Math.log2(poolSize);
        entropyVal.textContent = `${entropy.toFixed(1)} Bits of Entropy`;
        maxPasswordEntropy = entropy;

        // 3. Warning Flags Analysis
        const warnings = [];
        if (length < 8) {
            warnings.push({ type: 'red', text: 'Length below recommended 8 characters (Severe risk)' });
        } else if (length < 12) {
            warnings.push({ type: 'amber', text: 'Length is moderate. Aim for 12+ characters for safety.' });
        }

        // Pool balance checks
        const activeCategories = [containsLower, containsUpper, containsNumber, containsSymbol].filter(Boolean).length;
        if (activeCategories <= 1) {
            warnings.push({ type: 'red', text: 'Uses only one character class. Easily guessable.' });
        } else if (activeCategories === 2) {
            warnings.push({ type: 'amber', text: 'Uses only two character classes. Add numbers or symbols.' });
        }

        // Repeating patterns
        if (/(.)\1\1/.test(password)) {
            warnings.push({ type: 'amber', text: 'Contains repeating characters (e.g. "aaa"). Easy to filter.' });
        }

        // Keyboard sequences
        const commonSequences = ['qwerty', '12345', 'asdf', 'zxcv', 'password', 'admin', 'welcome'];
        const lowerPassword = password.toLowerCase();
        commonSequences.forEach(seq => {
            if (lowerPassword.includes(seq)) {
                warnings.push({ type: 'red', text: `Contains common keyboard walk or word: "${seq}"` });
            }
        });

        // Render warnings
        warningFlagsList.innerHTML = '';
        if (warnings.length === 0) {
            warningFlagsList.innerHTML = '<div class="flag-item"><div class="flag-icon green" style="background-color: var(--green); box-shadow: 0 0 6px var(--green);"></div><span class="flag-text">Zero warning flags detected. Excellent character diversity!</span></div>';
        } else {
            warnings.forEach(w => {
                const item = document.createElement('div');
                item.className = 'flag-item';
                item.innerHTML = `
                    <div class="flag-icon ${w.type}"></div>
                    <span class="flag-text">${w.text}</span>
                `;
                warningFlagsList.appendChild(item);
            });
        }

        // 4. Update Strength Bar & Labels
        // Standard entropy thresholds:
        // < 40 bits: Weak (Red)
        // 40-70 bits: Medium (Amber)
        // > 70 bits: Strong (Green)
        let percent = Math.min((entropy / 100) * 100, 100);
        strengthGaugeBar.style.width = `${percent}%`;

        if (entropy < 40) {
            strengthLabel.textContent = 'WEAK / VULNERABLE';
            strengthLabel.style.color = 'var(--red)';
            strengthGaugeBar.style.backgroundColor = 'var(--red)';
            strengthGaugeBar.style.boxShadow = '0 0 10px var(--red-glow)';
        } else if (entropy < 70) {
            strengthLabel.textContent = 'MODERATE';
            strengthLabel.style.color = 'var(--amber)';
            strengthGaugeBar.style.backgroundColor = 'var(--amber)';
            strengthGaugeBar.style.boxShadow = '0 0 10px var(--amber-glow)';
        } else {
            strengthLabel.textContent = 'SECURE / MILITARY';
            strengthLabel.style.color = 'var(--green)';
            strengthGaugeBar.style.backgroundColor = 'var(--green)';
            strengthGaugeBar.style.boxShadow = '0 0 10px var(--green-glow)';
        }

        // 5. Brute Force Crack Time Estimates
        // Total combinations: P = N^L
        const totalTries = Math.pow(poolSize, length);
        
        // Handle mathematical overflows elegantly by mapping to BigInt if necessary
        // In JS, Math.pow can handle up to 1.79e308 before Infinity
        
        const ratePC = 1e8;       // 100M
        const rateGPU = 5e10;     // 50B
        const rateBotnet = 1e13;  // 10T
        const rateSuper = 1e15;   // 1Q

        timePc.textContent = formatTime(totalTries / ratePC);
        timeGpu.textContent = formatTime(totalTries / rateGPU);
        timeBotnet.textContent = formatTime(totalTries / rateBotnet);
        timeSuper.textContent = formatTime(totalTries / rateSuper);

        updateOverviewStats();
    }

    function formatTime(seconds) {
        if (seconds === Infinity || seconds > 1e30) return 'Eons (>10^20 Years)';
        if (seconds === 0 || isNaN(seconds)) return 'Instant';
        if (seconds < 0.001) return '< 1 millisecond';
        if (seconds < 1) return 'Under a second';

        const secondsInMinute = 60;
        const secondsInHour = 3600;
        const secondsInDay = 86400;
        const secondsInMonth = 2592000;
        const secondsInYear = 31536000;

        if (seconds < secondsInMinute) {
            return `${Math.round(seconds)} seconds`;
        } else if (seconds < secondsInHour) {
            return `${Math.round(seconds / secondsInMinute)} minutes`;
        } else if (seconds < secondsInDay) {
            return `${Math.round(seconds / secondsInHour)} hours`;
        } else if (seconds < secondsInMonth) {
            return `${Math.round(seconds / secondsInDay)} days`;
        } else if (seconds < secondsInYear) {
            return `${Math.round(seconds / secondsInMonth)} months`;
        } else {
            const years = seconds / secondsInYear;
            if (years < 100) {
                return `${Math.round(years)} years`;
            } else if (years < 10000) {
                return `${Math.round(years / 100)} centuries`;
            } else if (years < 1e9) {
                return `${(years / 1000).toFixed(1)} thousand years`;
            } else if (years < 1e12) {
                return `${(years / 1e6).toFixed(1)} million years`;
            } else if (years < 1e15) {
                return `${(years / 1e9).toFixed(1)} billion years`;
            } else {
                return `Eons (10^${Math.floor(Math.log10(years))} years)`;
            }
        }
    }

    // ----------------------------------------
    // Secure Password Generator Logic
    // ----------------------------------------
    const generatedPwd = document.getElementById('generated-pwd');
    const lengthSlider = document.getElementById('length-slider');
    const lengthVal = document.getElementById('length-val');
    const chkUpper = document.getElementById('chk-upper');
    const chkLower = document.getElementById('chk-lower');
    const chkNumbers = document.getElementById('chk-numbers');
    const chkSymbols = document.getElementById('chk-symbols');
    const btnGeneratePwd = document.getElementById('btn-generate-pwd');
    const btnCopyGenerated = document.getElementById('btn-copy-generated');

    lengthSlider.addEventListener('input', () => {
        lengthVal.textContent = lengthSlider.value;
    });

    btnGeneratePwd.addEventListener('click', () => {
        const length = parseInt(lengthSlider.value);
        const upper = chkUpper.checked;
        const lower = chkLower.checked;
        const numbers = chkNumbers.checked;
        const symbols = chkSymbols.checked;

        const pwd = generateSecurePassword(length, upper, lower, numbers, symbols);
        generatedPwd.textContent = pwd;
        generatedPwd.style.color = 'var(--cyan)';
    });

    btnCopyGenerated.addEventListener('click', () => {
        const pwd = generatedPwd.textContent;
        if (pwd === 'Select options to generate...' || pwd === 'Failed: Select at least one option') return;

        navigator.clipboard.writeText(pwd).then(() => {
            const originalColor = generatedPwd.style.color;
            generatedPwd.textContent = 'COPIED TO CLIPBOARD!';
            generatedPwd.style.color = 'var(--green)';
            setTimeout(() => {
                generatedPwd.textContent = pwd;
                generatedPwd.style.color = originalColor;
            }, 1200);
        });
    });

    function generateSecurePassword(length, upper, lower, numbers, symbols) {
        const uppercasePool = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        const lowercasePool = 'abcdefghijklmnopqrstuvwxyz';
        const numbersPool = '0123456789';
        const symbolsPool = '!@#$%^&*()_+~`|}{[]:;?><,./-';

        let characterPool = '';
        let guaranteedChars = [];

        if (upper) {
            characterPool += uppercasePool;
            guaranteedChars.push(getRandomCharFromPool(uppercasePool));
        }
        if (lower) {
            characterPool += lowercasePool;
            guaranteedChars.push(getRandomCharFromPool(lowercasePool));
        }
        if (numbers) {
            characterPool += numbersPool;
            guaranteedChars.push(getRandomCharFromPool(numbersPool));
        }
        if (symbols) {
            characterPool += symbolsPool;
            guaranteedChars.push(getRandomCharFromPool(symbolsPool));
        }

        if (characterPool === '') {
            return 'Failed: Select at least one option';
        }

        let password = [...guaranteedChars];
        const remainingLength = length - guaranteedChars.length;

        // Fill the rest with random values
        const randomValues = new Uint32Array(remainingLength);
        window.crypto.getRandomValues(randomValues);

        for (let i = 0; i < remainingLength; i++) {
            const randomIndex = randomValues[i] % characterPool.length;
            password.push(characterPool[randomIndex]);
        }

        // Shuffle password characters using Fisher-Yates shuffle with window.crypto random indices
        for (let i = password.length - 1; i > 0; i--) {
            const arr = new Uint32Array(1);
            window.crypto.getRandomValues(arr);
            const j = arr[0] % (i + 1);
            [password[i], password[j]] = [password[j], password[i]];
        }

        return password.join('');
    }

    function getRandomCharFromPool(pool) {
        const arr = new Uint32Array(1);
        window.crypto.getRandomValues(arr);
        return pool[arr[0] % pool.length];
    }

    // ----------------------------------------
    // Cryptography Lab - Caesar Cipher
    // ----------------------------------------
    const caesarShift = document.getElementById('caesar-shift');
    const caesarShiftVal = document.getElementById('caesar-shift-val');
    const caesarInput = document.getElementById('caesar-input');
    const caesarOutput = document.getElementById('caesar-output');
    const caesarKeyDisplay = document.getElementById('caesar-key-display');
    const caesarWheelSvg = document.getElementById('caesar-wheel-svg');

    caesarShift.addEventListener('input', () => {
        const val = caesarShift.value;
        caesarShiftVal.textContent = val;
        caesarKeyDisplay.textContent = `+${val}`;
        
        // Rotate inner text element inside SVG
        const innerG = document.getElementById('caesar-inner-g');
        if (innerG) {
            innerG.setAttribute('transform', `rotate(${-val * (360 / 26)})`);
        }

        updateCaesar();
        highlightConnections(val);
    });

    caesarInput.addEventListener('input', updateCaesar);

    function updateCaesar() {
        const text = caesarInput.value;
        const shift = parseInt(caesarShift.value);
        caesarOutput.value = caesarEncrypt(text, shift);
    }

    function caesarEncrypt(text, shift) {
        return text.split('').map(char => {
            const code = char.charCodeAt(0);
            if (code >= 65 && code <= 90) { // Uppercase
                return String.fromCharCode(((code - 65 + shift) % 26) + 65);
            } else if (code >= 97 && code <= 122) { // Lowercase
                return String.fromCharCode(((code - 97 + shift) % 26) + 97);
            }
            return char; // Non-alphabetic
        }).join('');
    }

    function initCaesarWheel() {
        if (caesarWheelSvg.children.length > 0) return; // Already initialized

        // Clear and redraw
        caesarWheelSvg.innerHTML = '';

        // Draw backing circles
        const outerCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        outerCircle.setAttribute('r', '100');
        outerCircle.setAttribute('class', 'outer-ring');
        caesarWheelSvg.appendChild(outerCircle);

        const innerCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        innerCircle.setAttribute('r', '70');
        innerCircle.setAttribute('class', 'inner-ring');
        caesarWheelSvg.appendChild(innerCircle);

        // Draw line connectors (26 of them)
        const lineGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        lineGroup.id = 'connector-lines-group';
        for (let i = 0; i < 26; i++) {
            const angle = (i * 360 / 26) * Math.PI / 180;
            const x1 = 70 * Math.cos(angle);
            const y1 = 70 * Math.sin(angle);
            const x2 = 100 * Math.cos(angle);
            const y2 = 100 * Math.sin(angle);

            const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
            line.setAttribute('x1', x1.toFixed(2));
            line.setAttribute('y1', y1.toFixed(2));
            line.setAttribute('x2', x2.toFixed(2));
            line.setAttribute('y2', y2.toFixed(2));
            line.setAttribute('class', 'connector-lines');
            line.id = `connector-line-${i}`;
            lineGroup.appendChild(line);
        }
        caesarWheelSvg.appendChild(lineGroup);

        // Add Outer letters group
        const outerG = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        outerG.id = 'caesar-outer-g';
        for (let i = 0; i < 26; i++) {
            const char = String.fromCharCode(65 + i);
            // Rotate letters so they align outwards
            const angleDeg = i * 360 / 26;
            const angleRad = (angleDeg - 90) * Math.PI / 180; // offset by 90 to put 'A' at top
            const x = 90 * Math.cos(angleRad);
            const y = 90 * Math.sin(angleRad);

            const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            text.setAttribute('x', x.toFixed(2));
            text.setAttribute('y', y.toFixed(2));
            text.setAttribute('class', 'outer-ring-text');
            // Slight tilt of letters for aesthetic appeal
            text.setAttribute('transform', `rotate(${angleDeg}, ${x.toFixed(2)}, ${y.toFixed(2)})`);
            text.textContent = char;
            outerG.appendChild(text);
        }
        caesarWheelSvg.appendChild(outerG);

        // Add Inner letters group (this one rotates)
        const innerG = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        innerG.id = 'caesar-inner-g';
        innerG.setAttribute('style', 'transition: transform 0.4s cubic-bezier(0.4, 0, 0.2, 1); transform-origin: 0px 0px;');
        
        for (let i = 0; i < 26; i++) {
            const char = String.fromCharCode(65 + i);
            const angleDeg = i * 360 / 26;
            const angleRad = (angleDeg - 90) * Math.PI / 180;
            const x = 60 * Math.cos(angleRad);
            const y = 60 * Math.sin(angleRad);

            const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            text.setAttribute('x', x.toFixed(2));
            text.setAttribute('y', y.toFixed(2));
            text.setAttribute('class', 'inner-ring-text');
            text.setAttribute('transform', `rotate(${angleDeg}, ${x.toFixed(2)}, ${y.toFixed(2)})`);
            text.textContent = char;
            innerG.appendChild(text);
        }
        caesarWheelSvg.appendChild(innerG);

        highlightConnections(parseInt(caesarShift.value));
    }

    function highlightConnections(shift) {
        // Highlight active mapping connections
        const lines = document.querySelectorAll('.connector-lines');
        lines.forEach(l => {
            l.classList.remove('highlight-connection');
            l.style.stroke = '';
        });

        // Highlight line mapping plain to cipher
        // Since inner ring is rotated clockwise/counterclockwise, highlight mapping lines
        for (let i = 0; i < 26; i++) {
            const line = document.getElementById(`connector-line-${i}`);
            if (line) {
                // Flash highlight in orange/cyan
                if (i === 0 || i === shift) {
                    line.style.stroke = 'var(--cyan)';
                    line.style.strokeWidth = '1.5px';
                }
            }
        }
    }

    // ----------------------------------------
    // Cryptography Lab - Vigenere Cipher
    // ----------------------------------------
    const vigenereKey = document.getElementById('vigenere-key');
    const vigenereInput = document.getElementById('vigenere-input');
    const vigenereOutput = document.getElementById('vigenere-output');
    const vigenereStreamContainer = document.getElementById('vigenere-stream-container');

    vigenereKey.addEventListener('input', () => {
        vigenereKey.value = vigenereKey.value.toUpperCase().replace(/[^A-Z]/g, '');
        updateVigenere();
    });
    vigenereInput.addEventListener('input', updateVigenere);

    window.switchCipher = function(cipherType) {
        document.querySelectorAll('.cipher-tab-btn').forEach(btn => {
            if (btn.textContent.toLowerCase().includes(cipherType)) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
        document.querySelectorAll('.cipher-tab-content').forEach(c => {
            if (c.id === `cipher-${cipherType}`) {
                c.classList.add('active');
            } else {
                c.classList.remove('active');
            }
        });
    };

    function updateVigenere() {
        const text = vigenereInput.value;
        const key = vigenereKey.value;
        
        if (!key || key.length === 0) {
            vigenereOutput.value = text;
            renderVigenereStream(text, '');
            return;
        }

        const encrypted = vigenereEncrypt(text, key);
        vigenereOutput.value = encrypted;
        renderVigenereStream(text, key);
    }

    function vigenereEncrypt(text, key) {
        let keyIndex = 0;
        return text.split('').map(char => {
            const code = char.charCodeAt(0);
            if (code >= 65 && code <= 90) { // Uppercase
                const shift = key.charCodeAt(keyIndex % key.length) - 65;
                keyIndex++;
                return String.fromCharCode(((code - 65 + shift) % 26) + 65);
            } else if (code >= 97 && code <= 122) { // Lowercase
                const shift = key.charCodeAt(keyIndex % key.length) - 65;
                keyIndex++;
                return String.fromCharCode(((code - 97 + shift) % 26) + 97);
            }
            return char;
        }).join('');
    }

    function renderVigenereStream(text, key) {
        vigenereStreamContainer.innerHTML = '';
        if (!text || !key) {
            vigenereStreamContainer.innerHTML = '<div style="color: var(--text-muted); font-size: 0.85rem; font-style: italic;">Enter plain text and a key to map polyalphabetic cycles...</div>';
            return;
        }

        // Keep visual layout neat: limit to first 12 characters to avoid off-screen overflow
        const maxLen = Math.min(text.length, 14);
        
        const plainRow = document.createElement('div');
        plainRow.className = 'vigenere-row';
        plainRow.innerHTML = '<div class="vigenere-cell label-cell">Plaintext</div>';

        const keyRow = document.createElement('div');
        keyRow.className = 'vigenere-row';
        keyRow.innerHTML = '<div class="vigenere-cell label-cell">Key Stream</div>';

        const cipherRow = document.createElement('div');
        cipherRow.className = 'vigenere-row';
        cipherRow.innerHTML = '<div class="vigenere-cell label-cell">Ciphertext</div>';

        let keyIndex = 0;
        for (let i = 0; i < maxLen; i++) {
            const char = text[i];
            const code = char.charCodeAt(0);
            
            const plainCell = document.createElement('div');
            plainCell.className = 'vigenere-cell plain';
            plainCell.textContent = char === ' ' ? '␣' : char;
            plainRow.appendChild(plainCell);

            const keyCell = document.createElement('div');
            keyCell.className = 'vigenere-cell key';
            
            const cipherCell = document.createElement('div');
            cipherCell.className = 'vigenere-cell cipher';

            if ((code >= 65 && code <= 90) || (code >= 97 && code <= 122)) {
                const kChar = key[keyIndex % key.length];
                const shift = kChar.charCodeAt(0) - 65;
                keyIndex++;

                keyCell.textContent = kChar;
                
                let cipherVal = '';
                if (code >= 65 && code <= 90) {
                    cipherVal = String.fromCharCode(((code - 65 + shift) % 26) + 65);
                } else {
                    cipherVal = String.fromCharCode(((code - 97 + shift) % 26) + 97);
                }
                cipherCell.textContent = cipherVal;
            } else {
                keyCell.textContent = '-';
                keyCell.style.opacity = '0.3';
                cipherCell.textContent = char;
                cipherCell.style.opacity = '0.5';
            }

            keyRow.appendChild(keyCell);
            cipherRow.appendChild(cipherCell);
        }

        vigenereStreamContainer.appendChild(plainRow);
        vigenereStreamContainer.appendChild(keyRow);
        vigenereStreamContainer.appendChild(cipherRow);

        if (text.length > 14) {
            const indicatorStr = document.createElement('div');
            indicatorStr.style.cssText = 'color: var(--text-muted); font-size: 0.75rem; margin-top: 6px; font-style: italic;';
            indicatorStr.textContent = `(...Showing first 14 of ${text.length} characters to maintain display limits)`;
            vigenereStreamContainer.appendChild(indicatorStr);
        }
    }

    // ----------------------------------------
    // Defense Arena Scenarios Logic
    // ----------------------------------------
    const scenariosData = [
        {
            title: 'Spear Phishing Vector Detection',
            badge: 'Scenario 1 of 3',
            description: `You receive an urgent message that appears to come from standard administration channels:
            <pre>FROM: IT-Helpdesk Support &lt;admin@security-update-microsoft.com&gt;
SUBJECT: URGENT: System Authentication Required

Dear employee,
Our security infrastructure has detected anomalous traffic on your console.
To prevent immediate account suspension, you must re-verify your identity 
within 2 hours by logging into our secure gateway:
http://portal-login-microsoft.net/auth/verify</pre>
            <strong>Analyze the warning flags. What is your correct defensive response?</strong>`,
            options: [
                'Click the link immediately to authenticate and check if your account is locked.',
                'Forward the email to the security incident team (e.g. phishing-reports@company.com), do not click any links, and delete it.',
                'Reply back to the sender asking them to confirm that this message is authentic.'
            ],
            correct: 1,
            feedback: {
                success: `<strong>INCIDENT RESOLVED SUCCESSFULLY!</strong><br><br>You correctly spotted the phishing patterns:
                <ul>
                    <li><strong>Suspicious Domains:</strong> <code>security-update-microsoft.com</code> and <code>portal-login-microsoft.net</code> are lookalike domains created by attackers to deceive employees. Real operations use verified subdomain channels (e.g. <code>*.microsoft.com</code>).</li>
                    <li><strong>Manufactured Urgency:</strong> Threatening suspension within "2 hours" triggers panic to override security caution.</li>
                    <li><strong>Phishing reporting:</strong> Forwarding alerts to security operations ensures network filters can block the malicious domains company-wide.</li>
                </ul>`,
                fail: `<strong>DEFENSIVE FAILURE: BREACH SIMULATED</strong><br><br>The selected action compromised your credentials:
                <ul>
                    <li>Clicking verification links on unverified external domains inputs your credentials directly into an attacker's database (Credential Harvesting).</li>
                    <li>Replying to phishing senders validates that your email address is active, increasing target profile classification for subsequent attacks.</li>
                </ul>`
            }
        },
        {
            title: 'Identifying SQL Injection Vectors',
            badge: 'Scenario 2 of 3',
            description: `During a codebase audit, you encounter a login authentication query formatted like this:
            <pre>SELECT * FROM accounts WHERE user = '\${input_username}' AND pass = '\${input_password}'</pre>
            An attacker enters the following payload into the username input field:
            <pre>' OR '1'='1</pre>
            <strong>What happens when this string is executed by the SQL database?</strong>`,
            options: [
                'The SQL server detects the syntax mismatch and safely halts execution, throwing a syntax alert.',
                'The query resolves to: "SELECT * FROM accounts WHERE user = \'\' OR \'1\'=\'1\'...", making the statement evaluate to TRUE and authenticating the attacker without a password.',
                'The input crashes the database engine (Denial of Service), freezing all login sessions.'
            ],
            correct: 1,
            feedback: {
                success: `<strong>SQL AUDIT COMPLETED: VULNERABILITY MITIGATED!</strong><br><br>This is a classic SQL Injection (SQLi):
                <ul>
                    <li>The single quote <code>'</code> breaks out of the intended query string container.</li>
                    <li>Adding <code>OR '1'='1'</code> forces the WHERE clause condition to evaluate to true for every row in the table, returning the first account record (usually administrative).</li>
                    <li><strong>Defense:</strong> Secure systems use **Parameterized Queries (Prepared Statements)** where input strings are handled separately from query logic.</li>
                </ul>`,
                fail: `<strong>AUDIT FAIL: SQL INJECTION INTRUSION DETECTED</strong><br><br>The system was breached:
                <ul>
                    <li>Databases do not automatically halt on logical syntax shifts unless queries are prepared.</li>
                    <li>SQL engines evaluate raw string inputs literally, allowing string interpolation to alter code behavior dynamically.</li>
                </ul>`
            }
        },
        {
            title: 'MFA Push Bombing Resistance',
            badge: 'Scenario 3 of 3',
            description: `You wake up at 2:00 AM and notice your mobile phone vibrating repeatedly. It contains dozen of notifications requesting verification:
            <pre>NOTIFICATION: Multi-Factor Authenticator
Approve sign-in request for: [Corp-Console-Admin]
[APPROVE] / [DENY]</pre>
            You have not initiated any sign-in requests. The prompts continue to pop up every few seconds.
            <strong>What threat vector is active, and how do you respond?</strong>`,
            options: [
                'Click "Approve" so the notifications stop and you can go back to sleep. You will change password in the morning.',
                'Deny the prompt, immediately change your corporate password using a clean machine, and report the session attack to your IT Security Helpdesk.',
                'Ignore the prompts and silence your phone. Since you do not click approve, the attacker has zero chance of access.'
            ],
            correct: 1,
            feedback: {
                success: `<strong>MFA ATTACK CONTAINED SUCCESSFULLY!</strong><br><br>You responded correctly to "MFA Fatigue / Push Bombing":
                <ul>
                    <li><strong>The Threat:</strong> The attacker already obtained your password (possibly via credential leaks or phishing) and is attempting to sign in, spamming notifications in hopes that exhaustion makes you hit approve.</li>
                    <li><strong>Password compromised:</strong> Since they trigger MFA, your password is leaked. You must update it immediately.</li>
                    <li><strong>Reporting:</strong> Notifying security alerts responders to terminate all active sessions associated with your user token.</li>
                </ul>`,
                fail: `<strong>DEFENSIVE FAILURE: UNAUTHORIZED SYSTEM ENTRY</strong><br><br>Your system was compromised:
                <ul>
                    <li>Approving any unsolicited MFA notification gives the attacker an active authorization cookie.</li>
                    <li>Ignoring prompts leaves a leaked password active. The attacker can execute attacks during office hours or try alternative channels like SMS interception.</li>
                </ul>`
            }
        }
    ];

    let currentScenarioIndex = 0;
    let selectedOptionIndex = null;
    let scenariosAttempts = Array(scenariosData.length).fill(null); // stores { score, selected }

    const scenarioBadge = document.getElementById('scenario-badge');
    const scenarioTitle = document.getElementById('scenario-title');
    const scenarioDescription = document.getElementById('scenario-description');
    const scenarioOptions = document.getElementById('scenario-options');
    const btnPrevScenario = document.getElementById('btn-prev-scenario');
    const btnSubmitScenario = document.getElementById('btn-submit-scenario');
    const btnNextScenario = document.getElementById('btn-next-scenario');

    const explanationPanel = document.getElementById('scenario-explanation-panel');
    const explanationEmptyState = document.getElementById('explanation-empty-state');
    const explanationActiveState = document.getElementById('explanation-active-state');
    const feedbackBadgeStatus = document.getElementById('feedback-badge-status');
    const feedbackTextContent = document.getElementById('feedback-text-content');

    function loadScenario(index) {
        currentScenarioIndex = index;
        const data = scenariosData[index];

        // Load content
        scenarioBadge.textContent = data.badge;
        scenarioTitle.textContent = data.title;
        scenarioDescription.innerHTML = data.description;

        // Render options
        scenarioOptions.innerHTML = '';
        data.options.forEach((opt, oIdx) => {
            const item = document.createElement('div');
            item.className = 'option-item';
            item.dataset.index = oIdx;
            item.innerHTML = `
                <div class="option-radio"></div>
                <div class="option-text">${opt}</div>
            `;
            
            // Check if already attempted
            const attempt = scenariosAttempts[index];
            if (attempt !== null) {
                if (oIdx === attempt.selected) {
                    item.classList.add('selected');
                }
                item.style.cursor = 'default';
                item.style.pointerEvents = 'none';
            } else {
                item.addEventListener('click', () => selectOption(oIdx));
            }

            scenarioOptions.appendChild(item);
        });

        // Setup actions bar
        btnPrevScenario.disabled = index === 0;
        
        const attempt = scenariosAttempts[index];
        if (attempt !== null) {
            btnSubmitScenario.style.display = 'none';
            if (index < scenariosData.length - 1) {
                btnNextScenario.style.display = 'inline-flex';
                btnNextScenario.textContent = 'Next Scenario';
            } else {
                btnNextScenario.style.display = 'none';
            }
            showExplanation(attempt.score === 1, data.feedback);
        } else {
            btnSubmitScenario.style.display = 'inline-flex';
            btnSubmitScenario.disabled = true;
            btnNextScenario.style.display = 'none';
            hideExplanation();
        }

        selectedOptionIndex = null;
    }

    function selectOption(index) {
        if (scenariosAttempts[currentScenarioIndex] !== null) return; // already answered

        selectedOptionIndex = index;
        document.querySelectorAll('.option-item').forEach((item, idx) => {
            if (idx === index) {
                item.classList.add('selected');
            } else {
                item.classList.remove('selected');
            }
        });
        btnSubmitScenario.disabled = false;
    }

    btnSubmitScenario.addEventListener('click', () => {
        if (selectedOptionIndex === null) return;

        const data = scenariosData[currentScenarioIndex];
        const isCorrect = selectedOptionIndex === data.correct;
        const score = isCorrect ? 1 : 0;

        scenariosAttempts[currentScenarioIndex] = {
            selected: selectedOptionIndex,
            score: score
        };

        // Update statistics
        completedScenariosCount++;
        currentTotalScore += score;
        updateOverviewStats();

        // Lock options
        document.querySelectorAll('.option-item').forEach(item => {
            item.style.pointerEvents = 'none';
        });

        btnSubmitScenario.style.display = 'none';
        if (currentScenarioIndex < scenariosData.length - 1) {
            btnNextScenario.style.display = 'inline-flex';
        }

        showExplanation(isCorrect, data.feedback);
    });

    btnPrevScenario.addEventListener('click', () => {
        if (currentScenarioIndex > 0) {
            loadScenario(currentScenarioIndex - 1);
        }
    });

    btnNextScenario.addEventListener('click', () => {
        if (currentScenarioIndex < scenariosData.length - 1) {
            loadScenario(currentScenarioIndex + 1);
        }
    });

    function showExplanation(isSuccess, feedback) {
        explanationEmptyState.style.display = 'none';
        explanationActiveState.style.display = 'block';

        if (isSuccess) {
            feedbackBadgeStatus.textContent = 'SUCCESSFUL DEFENSE';
            feedbackBadgeStatus.className = 'feedback-badge success';
            feedbackTextContent.innerHTML = feedback.success;
        } else {
            feedbackBadgeStatus.textContent = 'BREACH SIMULATED';
            feedbackBadgeStatus.className = 'feedback-badge fail';
            feedbackTextContent.innerHTML = feedback.fail;
        }
    }

    function hideExplanation() {
        explanationEmptyState.style.display = 'flex';
        explanationActiveState.style.display = 'none';
    }

    function updateScenarioProgressCircle() {
        const svgCircle = document.getElementById('scenario-progress-svg');
        const scoreText = document.getElementById('score-text');
        const scoreStatusDesc = document.getElementById('score-status-desc');

        if (!svgCircle) return;

        const pct = Math.round((currentTotalScore / 3) * 100);
        // Dasharray formula for radial SVG progress mapping (circumference is 2 * pi * 15.9155 = 100)
        svgCircle.setAttribute('stroke-dasharray', `${pct}, 100`);
        scoreText.textContent = `${pct}%`;

        if (completedScenariosCount === 0) {
            scoreStatusDesc.textContent = 'Awaiting challenge inputs in Defense Arena...';
        } else if (completedScenariosCount < 3) {
            scoreStatusDesc.textContent = `Completed ${completedScenariosCount} of 3 scenarios. Current score: ${currentTotalScore}/3.`;
        } else {
            scoreStatusDesc.textContent = `All scenarios resolved. Final score: ${currentTotalScore}/3. Security credentials verified.`;
        }
    }

    // ----------------------------------------
    // Initialization Calls
    // ----------------------------------------
    // Initially run empty password check
    analyzePassword('');
    // Load first training scenario
    loadScenario(0);
});
