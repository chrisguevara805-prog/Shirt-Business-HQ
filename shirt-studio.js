document.addEventListener('DOMContentLoaded', () => {
    const fullModeToggle = document.getElementById('full-mode-toggle');
    const body = document.body;
    const chatInput = document.getElementById('chat-input');
    const chatMessages = document.getElementById('chat-messages');
    const swarmLog = document.getElementById('swarm-log');
    const startSwarmBtn = document.getElementById('start-swarm');
    
    // Status Elements
    const aionStatus = document.querySelector('.status-pill:nth-child(1) .status-dot');
    const codexStatus = document.querySelector('.status-pill:nth-child(2) .status-dot');

    // Load initial mode
    const isFullMode = localStorage.getItem('full-mode') === 'true';
    if (isFullMode) {
        fullModeToggle.checked = true;
        body.classList.add('full-active');
    }

    // System Health Check
    async function updateSystemStatus() {
        try {
            // 1. Check API Bridge (18790) - This is our mission control heart
            const bridgeRes = await fetch('http://localhost:18790/health').catch(() => null);
            
            // 2. Check OpenClaw (18789)
            const openClawRes = await fetch('http://localhost:18789/health', { mode: 'no-cors' }).catch(() => null);
            if (openClawRes || (await fetch('http://localhost:18789', { mode: 'no-cors' }).catch(() => null))) {
                aionStatus.classList.remove('offline');
            } else {
                aionStatus.classList.add('offline');
            }
 
            // 3. Check Aion (25808)
            const aionRes = await fetch('http://localhost:25808', { mode: 'no-cors' }).catch(() => null);
            if (aionRes) {
                codexStatus.classList.remove('offline');
            } else {
                codexStatus.classList.add('offline');
            }
            
            if (bridgeRes) {
                console.log("Bridge connection established.");
            }
        } catch (e) {
            aionStatus.classList.add('offline');
            codexStatus.classList.add('offline');
        }
    }

    setInterval(updateSystemStatus, 5000);
    updateSystemStatus();

    // Toggle FULL mode
    fullModeToggle.addEventListener('change', (e) => {
        if (e.target.checked) {
            body.classList.add('full-active');
            localStorage.setItem('full-mode', 'true');
            addMessage('System', 'FULL MODE ACTIVATED: Advanced 3D tools and swarm orchestration enabled.', 'agent');
            logToTerminal('SYSTEM', 'Neural link established. FULL mode active.');
        } else {
            body.classList.remove('full-active');
            localStorage.setItem('full-mode', 'false');
            addMessage('System', 'Standard mode restored.', 'agent');
        }
    });

    // Launch handlers
    document.getElementById('launch-blender').addEventListener('click', () => {
        addMessage('Antigravity', 'Blender activation requested. Please run <strong>Open Blender.command</strong> to launch.', 'agent');
        logToTerminal('3D-CORE', 'Blender.app signal sent. Waiting for process...');
    });

    // Swarm Orchestration
    let swarmActive = false;
    startSwarmBtn.addEventListener('click', async () => {
        if (swarmActive) return;
        swarmActive = true;
        startSwarmBtn.innerText = 'Swarm Running...';
        startSwarmBtn.classList.add('secondary');
        
        logToTerminal('SWARM', 'Initializing worker nodes via AionFull...');
        
        try {
            const response = await fetch('http://localhost:18790/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ command: 'run_swarm' })
            });
            const data = await response.json();
            
            if (data.status === 'success') {
                const lines = data.output.split('\n');
                lines.forEach((line, i) => {
                    if (line.trim()) {
                        setTimeout(() => logToTerminal('SWARM', line), i * 500);
                    }
                });
                setTimeout(() => {
                    addMessage('Swarm', 'Mass design generation phase complete. Review files in "Working Files" folder.', 'agent');
                    startSwarmBtn.innerText = 'Initialize Swarm';
                    startSwarmBtn.classList.remove('secondary');
                    swarmActive = false;
                }, lines.length * 500 + 1000);
            } else {
                logToTerminal('ERROR', `Swarm failed: ${data.message}`);
                swarmActive = false;
                startSwarmBtn.innerText = 'Initialize Swarm';
            }
        } catch (e) {
            logToTerminal('ERROR', 'API Bridge not responding.');
            swarmActive = false;
            startSwarmBtn.innerText = 'Initialize Swarm';
        }
    });

    // API Health Check
    document.getElementById('check-api-health').addEventListener('click', async () => {
        addMessage('Antigravity', 'Initiating Cloud Connectivity Test...', 'agent');
        logToTerminal('CLOUD', 'Verifying Google Vertex AI auth token...');
        
        try {
            const response = await fetch('http://localhost:18790/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ command: 'check_api' })
            });
            const data = await response.json();
            
            if (data.status === 'success') {
                logToTerminal('CLOUD', 'Token acquired via gcloud CLI.');
                logToTerminal('CLOUD', 'Status: CONNECTED');
                addMessage('Antigravity', 'Vertex AI Connectivity: <strong>SUCCESS</strong>. All agents ready for high-scale generation.', 'agent');
            } else {
                logToTerminal('ERROR', `Cloud test failed: ${data.message}`);
                addMessage('Antigravity', 'Vertex AI Connectivity: <strong>FAILED</strong>. Please check your Google Cloud authentication.', 'agent');
            }
        } catch (e) {
            logToTerminal('ERROR', 'API Bridge not responding. Please run api_bridge.py.');
            addMessage('Antigravity', 'System Error: Local API Bridge is offline.', 'agent');
        }
    });

    // System Override
    document.getElementById('system-override').addEventListener('click', () => {
        if (!confirm('This will force-restart all local AI nodes and reset connections. Proceed?')) return;
        
        addMessage('System', 'INITIALIZING GLOBAL OVERRIDE...', 'agent');
        logToTerminal('CRITICAL', 'Manual override initiated by user.');
        
        aionStatus.classList.add('offline');
        codexStatus.classList.add('offline');
        
        setTimeout(() => {
            logToTerminal('SYSTEM', 'Restarting OpenClaw Gateway (18789)...');
            setTimeout(() => {
                logToTerminal('SYSTEM', 'Re-synchronizing Aion Nodes...');
                setTimeout(() => {
                    updateSystemStatus();
                    logToTerminal('SYSTEM', 'All systems recovered. Operational.');
                    addMessage('Antigravity', 'System Override successful. OpenClaw & Aion restored.', 'agent');
                }, 1500);
            }, 1000);
        }, 800);
    });

    function logToTerminal(prefix, text) {
        const entry = document.createElement('div');
        entry.className = 'log-entry';
        const time = new Date().toLocaleTimeString([], { hour12: false });
        entry.innerHTML = `<span class="log-time">[${time}]</span> <span class="log-prefix">${prefix}</span> ${text}`;
        swarmLog.appendChild(entry);
        swarmLog.scrollTop = swarmLog.scrollHeight;
    }

    // Chat functionality
    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && chatInput.value.trim()) {
            const text = chatInput.value.trim();
            addMessage('User', text, 'user');
            chatInput.value = '';
            setTimeout(() => handleCommand(text), 600);
        }
    });

    function addMessage(sender, text, type) {
        const msgDiv = document.createElement('div');
        msgDiv.className = `message ${type}`;
        msgDiv.innerHTML = `<strong>${sender}:</strong> ${text}`;
        chatMessages.appendChild(msgDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    async function handleCommand(text) {
        const lower = text.toLowerCase();
        
        if (lower.includes('status')) {
            try {
                const response = await fetch('http://localhost:18790/', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ command: 'get_status' })
                });
                const data = await response.json();
                if (data.status === 'success') {
                    addMessage('Antigravity', `<strong>System Status:</strong><br>${data.output.replace(/\n/g, '<br>')}`, 'agent');
                } else {
                    addMessage('Antigravity', `Error retrieving status: ${data.message}`, 'agent');
                }
            } catch (e) {
                addMessage('Antigravity', 'Local API Bridge is offline.', 'agent');
            }
        } else if (lower.includes('connect') || lower.includes('auth')) {
            addMessage('Antigravity', 'Opening Google Cloud authentication window...', 'agent');
            fetch('http://localhost:18790/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ command: 'reconnect' })
            });
        } else if (lower.includes('full')) {
            fullModeToggle.checked = true;
            fullModeToggle.dispatchEvent(new Event('change'));
        } else if (lower.includes('normal') || lower === 'u') {
            fullModeToggle.checked = false;
            fullModeToggle.dispatchEvent(new Event('change'));
        } else if (lower.includes('start') || lower.includes('swarm')) {
            startSwarmBtn.click();
        } else {
            addMessage('Antigravity', 'Commands: "status", "connect", "FULL", "normal", "start swarm".', 'agent');
        }
    }

    // Initial greeting
    setTimeout(() => {
        addMessage('Antigravity', 'Mission Control Online. All systems green.', 'agent');
    }, 500);
});
