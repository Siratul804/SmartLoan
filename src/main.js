document.addEventListener('DOMContentLoaded', () => {
    const callForm = document.getElementById('callForm');
    const phoneNumberInput = document.getElementById('phoneNumber');
    const messageTextInput = document.getElementById('messageText');
    const statusMsg = document.getElementById('statusMsg');
    const submitBtn = document.getElementById('submitBtn');
    const callLogsBody = document.getElementById('callLogs');
    const noLogsRow = document.getElementById('noLogs');
    const totalCallsEl = document.getElementById('totalCalls');
    const clearLogsBtn = document.getElementById('clearLogs');

    const demoModeToggle = document.getElementById('demoMode');
    const simOverlay = document.getElementById('simOverlay');
    const simRecipient = document.getElementById('simRecipient');
    const simMessageDisplay = document.getElementById('simMessageDisplay');
    const endSimBtn = document.getElementById('endSimBtn');

    let logs = JSON.parse(localStorage.getItem('callLogs') || '[]');
    updateLogsTable();

    callForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const phoneNumber = phoneNumberInput.value.trim();
        const message = messageTextInput.value.trim();
        const isDemo = demoModeToggle.checked;

        // Basic validation
        if (!/^\d{10,11}$/.test(phoneNumber.replace(/\s/g, ''))) {
            showStatus('Please enter a valid Bangladeshi number (10-11 digits).', 'error');
            return;
        }

        const formattedRecipient = '+880' + (phoneNumber.startsWith('0') ? phoneNumber.substring(1) : phoneNumber);

        if (isDemo) {
            startSimulation(formattedRecipient, message);
            return;
        }

        setLoading(true);
        // ... rest of the fetch logic ...
        try {
            const response = await fetch('/api/make-call', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ phoneNumber, message }),
            });

            const data = await response.json();

            if (data.success) {
                showStatus('Call initiated successfully!', 'success');
                addLog({
                    recipient: formattedRecipient,
                    message: message,
                    time: new Date().toLocaleTimeString(),
                    status: 'Initiated',
                    id: data.callSid
                });
                phoneNumberInput.value = '';
            } else {
                showStatus('Failed: ' + data.error, 'error');
            }
        } catch (error) {
            console.error('Fetch error:', error);
            showStatus('Server connection failed. Ensure backend is running.', 'error');
        } finally {
            setLoading(false);
        }
    });

    function startSimulation(recipient, message) {
        simRecipient.textContent = recipient;
        simOverlay.classList.remove('hidden');
        simMessageDisplay.textContent = "Calling...";
        
        // Use Speech Synthesis
        const speech = new SpeechSynthesisUtterance(message);
        speech.rate = 0.9;
        speech.pitch = 1;
        
        // Simulate picking up after 2 seconds
        setTimeout(() => {
            simMessageDisplay.textContent = "Recipient received call. Speaking...";
            window.speechSynthesis.speak(speech);
        }, 2000);

        speech.onend = () => {
            simMessageDisplay.textContent = "Call ended.";
            setTimeout(() => {
                closeSimulation(recipient, message);
            }, 1000);
        };

        endSimBtn.onclick = () => {
            window.speechSynthesis.cancel();
            closeSimulation(recipient, message, 'Cancelled');
        };
    }

    function closeSimulation(recipient, message, status = 'Simulated') {
        simOverlay.classList.add('hidden');
        addLog({
            recipient: recipient,
            message: message,
            time: new Date().toLocaleTimeString(),
            status: status,
            id: 'sim-' + Math.random().toString(36).substr(2, 9)
        });
        showStatus(`Demo call ${status.toLowerCase()} successfully!`, 'success');
    }

    clearLogsBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to clear all logs?')) {
            logs = [];
            localStorage.setItem('callLogs', JSON.stringify(logs));
            updateLogsTable();
        }
    });

    function addLog(log) {
        logs.unshift(log);
        if (logs.length > 50) logs.pop(); // Keep last 50
        localStorage.setItem('callLogs', JSON.stringify(logs));
        updateLogsTable();
    }

    function updateLogsTable() {
        if (logs.length === 0) {
            noLogsRow.classList.remove('hidden');
            callLogsBody.innerHTML = '';
            callLogsBody.appendChild(noLogsRow);
            totalCallsEl.textContent = '0';
            return;
        }

        noLogsRow.classList.add('hidden');
        totalCallsEl.textContent = logs.length;
        
        callLogsBody.innerHTML = logs.map(log => `
            <tr class="group hover:bg-slate-50/50 transition-colors">
                <td class="py-5">
                    <div class="flex items-center gap-3">
                        <div class="w-8 h-8 rounded-lg bg-primary-50 flex items-center justify-center text-primary-600">
                            <i data-lucide="phone-forwarded" class="w-4 h-4"></i>
                        </div>
                        <span class="font-bold text-slate-800">${log.recipient}</span>
                    </div>
                </td>
                <td class="py-5 text-slate-500 font-medium">
                    <div class="truncate max-w-[200px]" title="${log.message}">${log.message}</div>
                </td>
                <td class="py-5">
                    <span class="text-slate-400 text-xs font-medium">${log.time}</span>
                </td>
                <td class="py-5">
                    <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full ${log.status === 'Initiated' ? 'bg-blue-50 text-blue-600' : 'bg-orange-50 text-orange-600'} text-[10px] font-black uppercase tracking-widest">
                        <span class="w-1 h-1 rounded-full ${log.status === 'Initiated' ? 'bg-blue-600' : 'bg-orange-600'}"></span>
                        ${log.status}
                    </span>
                </td>
            </tr>
        `).join('');

        // Re-initialize icons for new rows
        if (window.lucide) {
            window.lucide.createIcons();
        }
    }

    function showStatus(msg, type) {
        statusMsg.textContent = msg;
        statusMsg.classList.remove('hidden', 'bg-green-100', 'text-green-700', 'bg-red-100', 'text-red-700');
        
        if (type === 'success') {
            statusMsg.classList.add('bg-green-100', 'text-green-700');
        } else {
            statusMsg.classList.add('bg-red-100', 'text-red-700');
        }

        setTimeout(() => {
            statusMsg.classList.add('hidden');
        }, 5000);
    }

    function setLoading(isLoading) {
        if (isLoading) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = `
                <svg class="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Processing...</span>
            `;
        } else {
            submitBtn.disabled = false;
            submitBtn.innerHTML = `
                <span>Initiate Call</span>
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
                </svg>
            `;
        }
    }
});
